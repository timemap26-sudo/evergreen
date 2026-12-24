"""產生 voice/zh.bin：把 App 會念的中文句子先錄好，不靠裝置內建的機器人聲音。

改了會念出來的中文以後，重新執行一次：
  pip install sherpa-onnx opencc-python-reimplemented pypinyin numpy   （還需要 ffmpeg）
  下載並解開 https://github.com/k2-fsa/sherpa-onnx/releases/download/ 裡的
    tts-models/kokoro-multi-lang-v1_1.tar.bz2（念）
    asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.tar.bz2（聽，用來檢查有沒有念對）
  python3 tools/make-voice.py <念的資料夾> <聽的資料夾> [聲音編號]
不給資料夾就只列出要錄的句子。

語音模型是 Kokoro v1.1-zh（Apache-2.0）。沒錄到的句子，App 會自動改用裝置內建語音。
"""
import itertools, json, multiprocessing as mp, pathlib, re, struct, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MODEL, HEAR = (sys.argv + ['', ''])[1:3]
VOICE = int(sys.argv[3]) if len(sys.argv) > 3 else 3
SLOW = {'南無阿彌陀佛': .72, '南無觀世音菩薩': .72}  # 念經慢一點，才跟得上
# 念法和字面不同的地方（只影響發音，不影響畫面）
SAY = {'南無': '拿摩', '阿彌陀': '婀彌陀', '119': '一一九', '165': '一六五', '1966': '一九六六', 'iPad': '平板', 'iPadOS': '平板系統', '炷': '柱'}

def bare(s):  # 要和 kit.js 的 bare() 一致
    s = re.sub(r'[「」『』\s]', '', s)
    return re.sub(r'^[，、：；…]+|[，、：；…。！？]+$', '', s)

def lines():
    src = {f: re.sub(r'(?m)//.*$', '', (ROOT / 'js' / f'{f}.js').read_text()) for f in ['games', 'sports', 'app', 'online', 'goods', 'shop']}
    whole = set()
    for f, s in src.items():
        if f == 'goods':
            found = re.findall(r"(?:name|desc): '([^']+)'", s)
        elif f == 'shop':
            found = re.findall(r"'([^'\n<>${}]*[。，？]?[^'\n<>${}]*)'", s)
        else:
            found = re.findall(r"'([^'\n<>${}]+)'", s)
        whole |= {x for x in found if re.search('[一-龥]', x)}
    n = lambda a, b: range(a, b + 1)
    poses = ['舉左手', '舉右手', '雙手舉高', '雙手平舉', '左手平舉', '右手平舉', '雙手放胸前']
    whole |= {str(i) for i in n(1, 10)} | {f'答案是{i}' for i in n(1, 10)} | {f'倒了{i}瓶' for i in n(1, 9)}
    whole |= {f'{m}，共{i}個動作' for m in ['請看我做，記住順序', '再看一次'] for i in n(2, 8)}
    whole |= {f'{a}{p}' for a in ['相反，', '沒關係，是'] for p in poses}
    whole |= {f'我出{a}，{b}' for a in ['石頭', '剪刀', '布'] for b in ['請贏我', '請輸給我', '請跟我一樣']}
    whole |= {f'{a}加{b}' for a in n(1, 9) for b in n(1, 9)} | {f'{a}減{b}' for a in n(4, 15) for b in n(max(1, a - 10), a - 1)} | {f'減{i}' for i in n(1, 17)} | {'等於多少'}
    whole |= {f'得到{i}{u}' for u, m in [('球', 45), ('顆', 60), ('下', 56), ('瓶', 50), ('題', 12), ('公尺', 50), ('分', 18)] for i in n(0, m)} | {f'得到{i}分' for i in n(19, 100)} | {f'最多記住{i}個' for i in n(0, 8)}
    whole |= {f'{h}，今天覺得怎麼樣' for h in ['早安', '午安', '晚安']}
    out = set()
    for s in whole:
        for part in re.findall(r'[^。！？]+', s):
            k = bare(part)
            if k and len(k) <= 60 and not re.search(r'[*#=;()/|]', k): out.add(k)
    return sorted(out)

def spoken(k):
    for a in sorted(SAY, key=len, reverse=True): k = k.replace(a, SAY[a])
    return k

def job(keys):
    import numpy as np, opencc, sherpa_onnx as so
    from pypinyin import lazy_pinyin
    d, h = MODEL.rstrip('/') + '/', HEAR.rstrip('/') + '/'
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(
        model=d + 'model.onnx', voices=d + 'voices.bin', tokens=d + 'tokens.txt', data_dir=d + 'espeak-ng-data', dict_dir=d + 'dict',
        lexicon=f'{d}lexicon-us-en.txt,{d}lexicon-zh.txt'), num_threads=1), rule_fsts=f'{d}date-zh.fst,{d}number-zh.fst', max_num_sentences=1))
    asr = so.OfflineRecognizer.from_sense_voice(model=h + 'model.int8.onnx', tokens=h + 'tokens.txt', use_itn=False, language='zh', num_threads=1)
    cc, out, digits = opencc.OpenCC('tw2s'), [], '零一二三四五六七八九'

    def number(m):
        v = int(m[0])
        return m[0] if v > 100 else '一百' if v == 100 else digits[v] if v < 10 else ('' if v < 20 else digits[v // 10]) + '十' + (digits[v % 10] if v % 10 else '')

    def sound(t):  # 不分捲舌和前後鼻音的拼音，只看有沒有念對字
        return [re.sub('^(zh|ch|sh)', lambda m: m[0][0], q).replace('ng', 'n') for q in lazy_pinyin(re.sub(r'[^\u4e00-\u9fff]', '', t))]

    def say(text, speed, lead):
        a = tts.generate(lead + text + '。', sid=VOICE, speed=speed)
        x, sr = np.array(a.samples, dtype='float32'), a.sample_rate
        if lead:  # 模型開頭常多出一點雜音，所以前面先加引子，再從引子後面最安靜的地方切開
            f = sr // 100; e = np.array([np.sqrt(np.mean(x[i:i + f] ** 2)) for i in range(0, len(x) - f, f)])
            on = int(np.argmax(e > .02)); lo, hi = on + 18, min(on + 62, len(e) - 14)
            if hi <= lo + 3: return None, sr
            soft = np.convolve(e, np.ones(3) / 3, 'same'); at = lo + int(np.argmin(soft[lo:hi]))
            if soft[at] > .02: return None, sr
            while at + 1 < len(e) and soft[at + 1] < .012: at += 1  # 停頓的尾端，就是下一句的開頭
            x = x[max(0, (at - 1) * f):]
        loud = np.flatnonzero(np.abs(x) > .008)
        return x[max(0, loud[0] - 500):loud[-1] + 2400], sr  # 去掉頭尾的空白

    for k in keys:
        text = cc.convert(spoken(k)); want, best = sound(re.sub(r'\d+', number, text)), None
        for lead, extra in [('我说，', 1), ('你看，', 1), ('来，', .95), ('好，', 1), ('', 1)]:
            x, sr = say(text, SLOW.get(k, .93) * extra, lead)
            if x is None: continue
            s = asr.create_stream(); s.accept_waveform(sr, np.concatenate([np.zeros(sr // 4, 'float32'), x, np.zeros(sr // 3, 'float32')])); asr.decode_stream(s)
            got = sound(s.result.text); miss = sum(a != b for a, b in itertools.zip_longest(want, got)) + 2 * (len(got) > len(want))  # 多出字最不好
            if best is None or miss < best[0]: best = (miss, x, s.result.text)
            if not miss: break
        miss, x, heard = best
        voiced = x[np.abs(x) > .02]; x = x * min(.13 / np.sqrt(np.mean(voiced ** 2)), .95 / np.abs(x).max())  # 每句一樣大聲
        x[:200] *= np.linspace(0, 1, 200); x[-1200:] *= np.linspace(1, 0, 1200)
        mp3 = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '32k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=x.tobytes(), capture_output=True, check=True).stdout
        out.append((k, mp3, heard if miss else ''))
    return out

if __name__ == '__main__':
    keys = lines()
    if not MODEL: print('\n'.join(keys)); sys.exit(f'共 {len(keys)} 句')
    with mp.Pool(4) as p: made = list(itertools.chain(*p.imap_unordered(job, [keys[i::16] for i in range(16)])))
    clips = {k: m for k, m, _ in made}
    index, at = {}, 0
    for k in keys: index[k] = [at, len(clips[k])]; at += len(clips[k])
    head = json.dumps(index, ensure_ascii=False, separators=(',', ':')).encode()
    (ROOT / 'voice').mkdir(exist_ok=True)
    (ROOT / 'voice/zh.bin').write_bytes(struct.pack('<I', len(head)) + head + b''.join(clips[k] for k in keys))
    print(f'{len(keys)} 句，{(at + len(head)) / 1e6:.1f} MB')
    for k, _, heard in sorted(made):
        if heard: print('請自己聽一下：', k, '→', heard)
