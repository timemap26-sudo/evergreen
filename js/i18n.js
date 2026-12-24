// 語言：程式裡一律寫中文，顯示時才查這張表換成英文或德文。查不到就顯示中文。
// '中文': ['English', 'Deutsch']；{0} {1} 是會變的部分；單數和複數不同時用 | 隔開
const D = {
  // 首頁
  '長青好日子': ['Evergreen Days', 'Evergreen Days'],
  '字體大小': ['Text size', 'Schriftgröße'], '語言': ['Language', 'Sprache'],
  '標準字體': ['Standard text', 'Normale Schrift'], '大字體': ['Large text', 'Große Schrift'], '特大字體': ['Extra large text', 'Sehr große Schrift'],
  '有聲音': ['Sound on', 'Ton an'], '靜音': ['Sound off', 'Ton aus'],
  '今日運動': ['Today’s workout', 'Training für heute'], '4 個遊戲，約 10 分鐘': ['4 games, about 10 minutes', '4 Spiele, etwa 10 Minuten'],
  '最近七天運動了 {0} 天': ['Active on {0} of the last 7 days', 'An {0} der letzten 7 Tage aktiv'],
  '今天': ['Today', 'Heute'], '今天玩過': ['Played today', 'Heute gespielt'],
  '生活幫手': ['Daily help', 'Hilfe im Alltag'], '訂便當、問候、接送': ['Meals, calls, rides', 'Essen, Anrufe, Fahrten'],
  '活動筋骨': ['Movement', 'Bewegung'], '練反應': ['Reaction', 'Reaktion'], '練記憶': ['Memory', 'Gedächtnis'], '練腦力': ['Thinking', 'Denken'],
  '請坐在穩固的椅子上玩。頭暈、胸悶或疼痛，請馬上休息。': ['Please play on a sturdy chair. If you feel dizzy, short of breath or in pain, stop and rest.', 'Bitte auf einem stabilen Stuhl spielen. Bei Schwindel, Atemnot oder Schmerzen sofort ausruhen.'],
  // 遊戲說明、開始
  '輕鬆': ['Easy', 'Leicht'], '標準': ['Normal', 'Mittel'], '挑戰': ['Hard', 'Schwer'], '難度': ['Difficulty', 'Schwierigkeit'],
  '回首頁': ['Home', 'Startseite'], '開始': ['Start', 'Los'], '。': ['. ', '. '],
  '會用到鏡頭看您的動作。影像只在這台 iPad 上處理，不會錄影，也不會傳出去。': ['The camera is used to see your movements. The video stays on this iPad. It is never recorded or sent.', 'Die Kamera erkennt Ihre Bewegungen. Das Bild bleibt auf diesem iPad. Es wird weder aufgenommen noch gesendet.'],
  '準備中': ['Getting ready', 'Einen Moment'], '第一次會久一點，請稍等': ['The first time takes a little longer', 'Beim ersten Mal dauert es etwas länger'],
  '鏡頭還沒有打開': ['The camera is not on yet', 'Die Kamera ist noch nicht an'],
  '按網址列左邊的圖示，找到「網站設定」': ['Tap the icon left of the address bar and open “Website Settings”', 'Auf das Symbol links in der Adresszeile tippen und „Website-Einstellungen“ öffnen'],
  '把「相機」改成「允許」': ['Set “Camera” to “Allow”', '„Kamera“ auf „Erlauben“ stellen'], '回來按「再試一次」': ['Come back and tap “Try again”', 'Zurückkommen und „Noch einmal“ antippen'],
  '這個瀏覽器不能用鏡頭': ['This browser cannot use the camera', 'Dieser Browser kann die Kamera nicht nutzen'], '請用 Safari 打開這個網頁': ['Please open this page in Safari', 'Bitte diese Seite in Safari öffnen'],
  '如果是從 LINE 點進來，請選「用 Safari 開啟」': ['If you came from LINE, choose “Open in Safari”', 'Wenn Sie aus LINE kommen, „In Safari öffnen“ wählen'],
  '鏡頭現在不能用': ['The camera is not available', 'Die Kamera ist gerade nicht verfügbar'], '請關掉其他正在用鏡頭的 App': ['Close other apps that use the camera', 'Andere Apps schließen, die die Kamera nutzen'], '再按「再試一次」': ['Then tap “Try again”', 'Dann „Noch einmal“ antippen'],
  '遊戲沒有準備好': ['The game could not load', 'Das Spiel konnte nicht laden'], '請確認 iPad 有連上網路': ['Check that the iPad is online', 'Prüfen, ob das iPad mit dem Internet verbunden ist'], '請把 iPadOS 更新到 16.4 以上': ['Update to iPadOS 16.4 or later', 'Auf iPadOS 16.4 oder neuer aktualisieren'],
  '再試一次': ['Try again', 'Noch einmal'], '✕ 結束': ['✕ Quit', '✕ Beenden'], '{0} 分': ['{0} pts', '{0} Pkt.'],
  '請把手舉到胸前，張開手掌': ['Hold your hand in front of your chest, palm open', 'Hand vor die Brust halten, Handfläche offen'], '請靠近一點': ['Please come closer', 'Bitte etwas näher kommen'],
  '請坐在 iPad 前面，讓鏡頭看到上半身': ['Sit in front of the iPad so the camera sees your upper body', 'Bitte so vor das iPad setzen, dass der Oberkörper zu sehen ist'], '請往後退一點': ['Please move back a little', 'Bitte etwas zurückgehen'],
  '請往右邊移一點': ['Please move a little to the right', 'Bitte etwas nach rechts rücken'], '請往左邊移一點': ['Please move a little to the left', 'Bitte etwas nach links rücken'],
  '請把 iPad 往下斜一點，讓鏡頭看到胸口': ['Tilt the iPad down so the camera sees your chest', 'iPad etwas nach unten neigen, damit die Brust zu sehen ist'],
  '位置很好，準備開始': ['Good position. Get ready', 'Gute Position. Gleich geht es los'], '看不到您，遊戲先暫停': ['I can’t see you. Game paused', 'Ich sehe Sie nicht. Spiel pausiert'], '請把手舉到胸前': ['Hold your hand in front of your chest', 'Bitte die Hand vor die Brust halten'],
  // 結果
  '太厲害了！': ['Fantastic!', 'Großartig!'], '表現很好！': ['Well done!', 'Gut gemacht!'], '有動就有進步！': ['Every bit counts!', 'Jede Bewegung zählt!'],
  '得到': ['You got', 'Geschafft:'], '最多記住': ['Longest:', 'Längste Folge:'], '{0} 顆星': ['{0} stars', '{0} Sterne'],
  '下': ['rep|reps', 'Wiederholung|Wiederholungen'], '顆': ['point|points', 'Punkt|Punkte'], '分': ['point|points', 'Punkt|Punkte'], '題': ['right', 'richtig'], '個': ['move|moves', 'Bewegung|Bewegungen'],
  '（共 {0} 題）': [' (of {0})', ' (von {0})'], '🎉 打破自己的紀錄！': ['🎉 A new personal best!', '🎉 Neuer persönlicher Rekord!'], '{0}最佳紀錄：{1} {2}': ['Best on {0}: {1} {2}', 'Rekord ({0}): {1} {2}'],
  '或舉左手 2 秒': ['or left hand up for 2 s', 'oder linke Hand 2 s hoch'], '或舉右手 2 秒': ['or right hand up for 2 s', 'oder rechte Hand 2 s hoch'], '下一個：{0}': ['Next: {0}', 'Weiter: {0}'], '再玩一次': ['Play again', 'Noch einmal'],
  '喝口水，休息一下再繼續。': ['Have some water and a short rest first.', 'Trinken Sie etwas und ruhen Sie sich kurz aus.'],
  // 動作
  '舉左手': ['Left hand up', 'Linke Hand hoch'], '舉右手': ['Right hand up', 'Rechte Hand hoch'], '雙手舉高': ['Both hands up', 'Beide Hände hoch'], '雙手平舉': ['Both arms out', 'Beide Arme zur Seite'],
  '左手平舉': ['Left arm out', 'Linker Arm zur Seite'], '右手平舉': ['Right arm out', 'Rechter Arm zur Seite'], '雙手放胸前': ['Hands on chest', 'Hände auf die Brust'], '放下': ['Hands down', 'Hände runter'],
  '左': ['L', 'L'], '右': ['R', 'R'],
  // 長青體操
  '長青體操': ['Gentle exercise', 'Sanfte Gymnastik'], '慢慢舉高，再放下': ['Slowly lift, then lower', 'Langsam heben, dann senken'], '像小鳥張開翅膀，再放下': ['Spread your wings, then lower', 'Arme wie Flügel ausbreiten, dann senken'],
  '擴胸運動': ['Open the chest', 'Brust öffnen'], '手放胸前，再往兩邊打開': ['Hands to chest, then open wide', 'Hände zur Brust, dann weit öffnen'],
  '左右輪流舉手': ['Hands up in turn', 'Hände im Wechsel hoch'], '左手舉高，換右手舉高': ['Left hand up, then right hand up', 'Linke Hand hoch, dann rechte Hand'],
  '身體側彎': ['Side bends', 'Zur Seite neigen'], '慢慢彎向左邊，再彎向右邊': ['Slowly bend left, then right', 'Langsam nach links, dann nach rechts neigen'],
  '左右轉頭': ['Turn your head', 'Kopf drehen'], '慢慢看左邊，再看右邊': ['Slowly look left, then right', 'Langsam nach links, dann nach rechts schauen'],
  '輪流抬腿': ['Lift your legs in turn', 'Beine im Wechsel heben'], '請坐穩，左腿抬一下，換右腿': ['Sit firmly. Lift the left leg, then the right', 'Fest sitzen. Linkes Bein heben, dann das rechte'],
  '跳過這個動作': ['Skip this one', 'Überspringen'], '完成 {0} 個動作，全身都活動到了': ['Exercises finished: {0}. Your whole body got moving', 'Fertige Übungen: {0}. Der ganze Körper war in Bewegung'],
  '{0}。做不到可以跳過': ['{0}. You can skip it if you like', '{0}. Sie können es auch überspringen'], '做得好！': ['Well done!', 'Gut gemacht!'], '做得好，休息一下': ['Well done. Take a short rest', 'Gut gemacht. Kurz ausruhen'],
  '看示範小人，跟著慢慢做': ['Watch the figure and follow slowly', 'Der Figur zusehen und langsam mitmachen'], '做到了會自動幫您數': ['Each repetition is counted for you', 'Jede Wiederholung wird gezählt'], '不趕時間，做不到就跳過': ['No rush. Skip anything you like', 'Kein Zeitdruck. Überspringen ist erlaubt'],
  // 採水果
  '採水果': ['Pick the fruit', 'Obst pflücken'], '伸手摘水果，蜜蜂不要碰': ['Pick the fruit, avoid the bees', 'Obst pflücken, Bienen meiden'], '伸手摘水果，蜜蜂不要碰喔': ['Reach out and pick the fruit, but avoid the bees', 'Pflücken Sie das Obst, aber meiden Sie die Bienen'],
  '伸手摘水果': ['Reach out and pick the fruit', 'Hand ausstrecken und Obst pflücken'], '伸手把水果摘下來': ['Reach out and pick the fruit', 'Strecken Sie die Hand aus und pflücken Sie das Obst'],
  '小心蜜蜂': ['Mind the bee', 'Vorsicht, Biene'], '平均 {0} 秒摘到一顆': ['One piece every {0} seconds on average', 'Im Schnitt {0} Sekunden pro Frucht'], '下次把手伸出去碰水果': ['Next time, reach out and touch the fruit', 'Nächstes Mal die Hand zum Obst ausstrecken'],
  '水果會出現在您身邊': ['Fruit appears around you', 'Rund um Sie erscheint Obst'], '伸手碰到就摘下來': ['Touch it to pick it', 'Berühren heißt pflücken'], '標準和挑戰會有蜜蜂，不要碰': ['Normal and Hard have bees. Don’t touch them', 'Bei Mittel und Schwer gibt es Bienen. Nicht berühren'],
  // 左右拍氣球
  '左右拍氣球': ['Pop the balloons', 'Luftballons'], '左手拍紅色，右手拍藍色': ['Left hand: red. Right hand: blue', 'Linke Hand: rot. Rechte Hand: blau'], '左手拍紅色氣球，右手拍藍色氣球': ['Tap red balloons with your left hand, blue ones with your right', 'Rote Ballons mit der linken Hand, blaue mit der rechten'],
  '左右手分工，手腦一起動': ['Two hands, two jobs: good for body and mind', 'Zwei Hände, zwei Aufgaben: gut für Körper und Kopf'], '換另一隻手': ['Other hand', 'Andere Hand'],
  '紅色氣球，用左手拍': ['Red balloons: left hand', 'Rote Ballons: linke Hand'], '藍色氣球，用右手拍': ['Blue balloons: right hand', 'Blaue Ballons: rechte Hand'], '拍錯手沒關係，換手再拍': ['Wrong hand? Just try the other one', 'Falsche Hand? Einfach die andere nehmen'],
  // 聽口令
  '聽口令': ['Follow the call', 'Auf Kommando'], '照著做': ['Do this', 'Genau so'], '相反做': ['Do the opposite', 'Umgekehrt'], '相反，{0}': ['Opposite: {0}', 'Umgekehrt: {0}'], '手放下': ['Hands down', 'Hände runter'], '請把手放下': ['Please lower your hands', 'Bitte die Hände senken'],
  '平均反應 {0} 秒': ['Average reaction: {0} seconds', 'Reaktion im Schnitt: {0} Sekunden'], '慢慢來，多玩幾次就會更順': ['Take your time. It gets easier with practice', 'Nur Geduld. Mit Übung wird es leichter'],
  '要{0}': ['It was: {0}', 'Richtig: {0}'], '答對了！': ['Correct!', 'Richtig!'], '好反應！': ['Quick thinking!', 'Schnell reagiert!'], '真厲害！': ['Excellent!', 'Ausgezeichnet!'],
  '「照著做」：說左手就舉左手': ['“Do this”: hear left, lift left', '„Genau so“: links gehört, links heben'], '「相反做」：說左手要舉右手': ['“Do the opposite”: hear left, lift right', '„Umgekehrt“: links gehört, rechts heben'], '每一題做完，手先放下': ['Lower your hands after each one', 'Nach jeder Runde die Hände senken'],
  // 動作記憶
  '動作記憶': ['Remember the moves', 'Bewegungen merken'], '換您做，第 {0} 個動作': ['Your turn: move {0}', 'Sie sind dran: Bewegung {0}'], '共 {0} 個動作': ['{0} moves', '{0} Bewegungen'], '{0}，共{1}個動作': ['{0}. {1} moves', '{0}. {1} Bewegungen'],
  '答對 {0} 回合': ['Rounds correct: {0}', 'Richtige Runden: {0}'], '請看我做，記住順序': ['Watch me and remember the order', 'Zusehen und die Reihenfolge merken'], '換您做': ['Your turn', 'Sie sind dran'], '對！': ['Yes!', 'Ja!'],
  '全部答對！': ['All correct!', 'Alles richtig!'], '全部答對': ['All correct', 'Alles richtig'], '是{0}': ['It was: {0}', 'Es war: {0}'], '沒關係，是{0}': ['No problem. It was: {0}', 'Macht nichts. Es war: {0}'], '再看一次': ['Watch once more', 'Noch einmal zusehen'],
  '先看小人做一串動作': ['Watch the figure do a few moves', 'Der Figur bei den Bewegungen zusehen'], '再照順序做出來': ['Then do them in the same order', 'Dann in gleicher Reihenfolge nachmachen'], '每過一關，多記一個動作': ['Each round adds one more move', 'Jede Runde kommt eine Bewegung dazu'],
  // 翻牌配對
  '翻牌配對': ['Matching pairs', 'Paare finden'], '先看清楚位置': ['Remember where they are', 'Plätze gut merken'], '先看清楚每張牌的位置': ['Remember where each card is', 'Merken Sie sich den Platz jeder Karte'],
  '手停在牌上，就會翻開': ['Hold your hand over a card to flip it', 'Hand über eine Karte halten, um sie umzudrehen'], '開始。手停在牌上，就會翻開': ['Go. Hold your hand over a card to flip it', 'Los. Hand über eine Karte halten, um sie umzudrehen'],
  '翻了 {0} 次，用時 {1} 秒': ['{0} tries in {1} seconds', '{0} Versuche in {1} Sekunden'], '配對成功！': ['A pair!', 'Ein Paar!'],
  '先記住每張牌的位置': ['Remember where each card is', 'Den Platz jeder Karte merken'], '舉起手，手停在牌上就會翻開': ['Raise a hand and hold it over a card to flip it', 'Hand heben und über eine Karte halten, um sie umzudrehen'], '找出兩張一樣的牌': ['Find two cards that match', 'Zwei gleiche Karten finden'],
  // 動腦猜拳
  '動腦猜拳': ['Rock, paper, scissors', 'Schere, Stein, Papier'], '石頭': ['rock', 'Stein'], '剪刀': ['scissors', 'Schere'], '布': ['paper', 'Papier'], '請贏我': ['Please win', 'Bitte gewinnen'], '請輸給我': ['Please lose', 'Bitte verlieren'], '請跟我一樣': ['Show the same', 'Das Gleiche zeigen'],
  '手靠近鏡頭一點會更清楚': ['Hold your hand closer to the camera', 'Hand etwas näher an die Kamera halten'], '我出{0}': ['I show {0}', 'Ich zeige {0}'], '我出{0}，{1}': ['I show {0}. {1}', 'Ich zeige {0}. {1}'], '要出{0} {1}': ['It was {0} {1}', 'Richtig war {0} {1}'], '好棒！': ['Great!', 'Super!'], '真聰明！': ['Clever!', 'Clever!'],
  '我先出拳，再看題目': ['I show my hand, then read the task', 'Ich zeige meine Hand, dann Aufgabe lesen'], '有時要贏我，有時要輸給我': ['Sometimes you win, sometimes you lose on purpose', 'Mal gewinnen, mal absichtlich verlieren'], '手舉到胸前，面向鏡頭': ['Hold your hand at your chest, facing the camera', 'Hand vor die Brust, zur Kamera zeigen'],
  // 手指算數
  '手指算數': ['Finger maths', 'Rechnen mit Fingern'], '{0}加{1}': ['{0} plus {1}', '{0} plus {1}'], '{0}減{1}': ['{0} minus {1}', '{0} minus {1}'], '{0}加{1}減{2}': ['{0} plus {1} minus {2}', '{0} plus {1} minus {2}'], '{0}等於多少': ['What is {0}?', 'Was ist {0}?'],
  '平均 {0} 秒答一題': ['{0} seconds per answer on average', 'Im Schnitt {0} Sekunden pro Antwort'], '手指張開、面向鏡頭會更清楚': ['Spread your fingers and face the camera', 'Finger spreizen und zur Kamera zeigen'],
  '用兩隻手的手指比出答案': ['Show the answer with both hands', 'Antwort mit beiden Händen zeigen'], '用手指比出答案': ['Show the answer with your fingers', 'Antwort mit den Fingern zeigen'], '答對了，是 {0}！': ['Correct, it’s {0}!', 'Richtig, {0}!'], '答案是 {0}': ['The answer is {0}', 'Die Antwort ist {0}'], '答對了': ['Correct', 'Richtig'], '您比 {0}': ['You: {0}', 'Sie: {0}'],
  '看題目，心裡算一算': ['Read the sum and work it out', 'Aufgabe lesen und im Kopf rechnen'], '手指張開，面向鏡頭': ['Spread your fingers and face the camera', 'Finger spreizen und zur Kamera zeigen'],

  // 球類
  '遊戲': ['Games', 'Spiele'], '球類運動': ['Ball sports', 'Ballsport'], '動動身體': ['Move', 'Bewegen'], '動動腦': ['Think', 'Denken'], '全身運動': ['Full body', 'Ganzer Körper'],
  '網球': ['Tennis', 'Tennis'], '桌球': ['Table tennis', 'Tischtennis'], '保齡球': ['Bowling', 'Bowling'], '高爾夫': ['Golf', 'Golf'],
  '球': ['ball|balls', 'Ball|Bälle'], '瓶': ['pin|pins', 'Pin|Pins'], '最長連續打回 {0} 球': ['Longest rally: {0}', 'Längster Ballwechsel: {0}'], '連續 {0} 球！': ['{0} in a row!', '{0} in Folge!'], '好球！': ['Nice shot!', 'Schöner Schlag!'], '漂亮！': ['Lovely!', 'Sehr schön!'], '差一點': ['So close', 'Knapp daneben'],
  '圓圈變黃色時，揮拍打球': ['Swing when the ring turns yellow', 'Schlagen, wenn der Ring gelb wird'], '球飛過來，圓圈變黃色時，揮拍打回去': ['When the ring turns yellow, swing and hit the ball back', 'Wenn der Ring gelb wird, schlagen Sie den Ball zurück'],
  '球拍對準球，把球擋回去': ['Move your bat to the ball', 'Schläger zum Ball bewegen'], '把球拍移到球的前面，把球擋回去': ['Move your bat in front of the ball to send it back', 'Halten Sie den Schläger vor den Ball, um ihn zurückzuspielen'],
  '球會飛到您的左邊或右邊': ['The ball comes to your left or right', 'Der Ball kommt links oder rechts'], '圓圈變黃色時，揮手打球': ['Swing your arm when the ring turns yellow', 'Arm schwingen, wenn der Ring gelb wird'], '左手、右手都有球拍': ['You have a racket in each hand', 'Sie haben in jeder Hand einen Schläger'],
  '球會飛到您的面前': ['The ball comes straight at you', 'Der Ball kommt auf Sie zu'], '把球拍移過去，把球擋回去': ['Move your bat there to send it back', 'Schläger hinbewegen und zurückspielen'], '連續越多球，球會越快': ['Longer rallies get faster', 'Je länger der Ballwechsel, desto schneller'],
  '手先放下，再往上甩，把球丟出去': ['Lower your hand, then swing up to bowl', 'Hand senken, dann nach oben schwingen'], '箭頭對準球瓶的時候，手從下面往上甩，把球丟出去': ['When the arrow points at the pins, swing your hand up to bowl', 'Wenn der Pfeil auf die Pins zeigt, schwingen Sie die Hand nach oben'],
  '全倒！': ['Strike!', 'Strike!'], '補全倒！': ['Spare!', 'Spare!'], '倒了 {0} 瓶': ['Pins down: {0}', 'Gefallene Pins: {0}'], '差一點，再來一球': ['So close. Try again', 'Knapp daneben. Noch ein Ball'], '全倒 {0} 次，補全倒 {1} 次': ['Strikes: {0}. Spares: {1}', 'Strikes: {0}. Spares: {1}'],
  '箭頭會左右移動': ['The arrow moves from side to side', 'Der Pfeil wandert hin und her'], '對準球瓶時，手從下往上甩': ['When it points at the pins, swing your hand up', 'Zeigt er auf die Pins, Hand nach oben schwingen'], '一共五局，每局兩球': ['Five frames, two balls each', 'Fünf Runden mit je zwei Bällen'],
  '雙手往旁邊舉起來': ['Lift both hands to one side', 'Beide Hände zu einer Seite heben'], '力量到旗子時，往另一邊揮': ['At the flag, swing to the other side', 'Bei der Fahne zur anderen Seite schwingen'], '雙手往旁邊舉起來，力量到旗子的時候，再往另一邊揮過去': ['Lift both hands to one side. When the pointer reaches the flag, swing across to the other side', 'Heben Sie beide Hände zu einer Seite. Ist der Zeiger bei der Fahne, schwingen Sie zur anderen Seite'],
  '很接近！': ['Very close!', 'Ganz nah!'], '上果嶺了！': ['On the green!', 'Auf dem Grün!'], '一桿進洞！': ['Hole in one!', 'Hole-in-one!'], '太近了，再久一點': ['Too short. Wait a little longer', 'Zu kurz. Etwas länger warten'], '太遠了，輕一點': ['Too far. A little less', 'Zu weit. Etwas weniger'], '一桿進洞 {0} 次': ['Holes in one: {0}', 'Hole-in-one: {0}'],
  '指針走到旗子時，往另一邊揮': ['When the pointer reaches the flag, swing across', 'Ist der Zeiger bei der Fahne, zur anderen Seite schwingen'], '一共六洞，越準分數越高': ['Six holes. The closer, the more points', 'Sechs Löcher. Je genauer, desto mehr Punkte'],

  // 生活幫手：分類和商品
  '心靈祈福': ['Spiritual', 'Seelsorge'], '拜佛拜神': ['Temple visit', 'Tempelbesuch'], '陪您去廟裡拜拜。不方便出門，也可以請人代拜。': ['We go to the temple with you, or on your behalf.', 'Wir gehen mit Ihnen in den Tempel oder an Ihrer Stelle.'], '陪同參拜，半天': ['Go together, half a day', 'Gemeinsam, halber Tag'], '請人代拜': ['Go on my behalf', 'An meiner Stelle'], '想拜': ['Pray to', 'Beten zu'], '佛祖': ['Buddha', 'Buddha'], '觀音': ['Guanyin', 'Guanyin'], '媽祖': ['Mazu', 'Mazu'], '土地公': ['Earth God', 'Erdgott'], '其他': ['Other', 'Andere'], '哪一間廟': ['Which temple', 'Welcher Tempel'], '例如：龍山寺，或寫「還沒決定」': ['e.g. Longshan Temple, or “not sure yet”', 'z. B. Longshan-Tempel oder „noch offen“'],
  '念經祈福': ['Sutra chanting', 'Sutra-Rezitation'], '用電話一起念，或請人到家裡念。': ['Chant together by phone, or at your home.', 'Gemeinsam am Telefon oder bei Ihnen zu Hause.'], '電話，30 分鐘': ['By phone, 30 minutes', 'Am Telefon, 30 Minuten'], '到府，1 小時': ['At home, 1 hour', 'Zu Hause, 1 Stunde'], '為了': ['For', 'Für'], '平安健康': ['Peace and health', 'Frieden und Gesundheit'], '想念親人': ['A loved one', 'Einen lieben Menschen'], '讓心安靜': ['A calm mind', 'Innere Ruhe'],
  '禱告陪伴': ['Prayer', 'Gebet'], '聽您說說心事，陪您一起禱告。': ['Someone who listens and prays with you.', 'Jemand hört zu und betet mit Ihnen.'], '電話禱告': ['By phone', 'Am Telefon'], '到府禱告': ['At home', 'Zu Hause'], '信仰': ['Faith', 'Glaube'], '基督教': ['Protestant', 'Evangelisch'], '天主教': ['Catholic', 'Katholisch'],
  '算命聊聊': ['Fortune telling', 'Wahrsagen'], '聊聊運勢和心事，結果參考就好。有人要您花大錢改運，請先問家人。': ['A chat about your fortune, just for fun. If anyone asks for a lot of money to change your luck, ask your family first.', 'Ein Gespräch über die Zukunft, nur zum Spaß. Will jemand viel Geld, um Ihr Glück zu ändern, fragen Sie zuerst die Familie.'], '想問': ['About', 'Thema'], '整體運勢': ['General', 'Allgemein'], '家人': ['Family', 'Familie'], '平安順利': ['Peace and luck', 'Frieden und Glück'],
  '吃的用的': ['Food & goods', 'Essen & Einkauf'], '問候陪伴': ['Company', 'Gesellschaft'], '預約接送': ['Rides', 'Fahrten'], '行動輔具': ['Mobility', 'Mobilität'], '居家安全': ['Safe home', 'Zuhause'],
  '營養便當': ['Healthy meals', 'Gesunde Mahlzeiten'], '做好送到家，不用自己開伙。': ['Cooked and delivered to your door.', 'Fertig gekocht und nach Hause geliefert.'],
  '單次': ['One time', 'Einmalig'], '一週 5 天': ['5 days a week', '5 Tage pro Woche'], '一週 7 天': ['7 days a week', '7 Tage pro Woche'],
  '口味': ['Type', 'Art'], '一般': ['Regular', 'Normal'], '軟的好咬': ['Soft', 'Weich'], '少鹽': ['Low salt', 'Wenig Salz'], '吃素': ['Vegetarian', 'Vegetarisch'], '哪一餐': ['Which meal', 'Welche Mahlzeit'], '午餐': ['Lunch', 'Mittagessen'], '晚餐': ['Dinner', 'Abendessen'], '從哪一天開始': ['Start date', 'Beginn'],
  '蔬菜水果箱': ['Fruit & veg box', 'Obst- und Gemüsekiste'], '當季蔬菜和水果，一箱送到家。': ['A box of seasonal fruit and vegetables, delivered.', 'Eine Kiste mit Obst und Gemüse der Saison, nach Hause geliefert.'], '每週一箱': ['One box a week', 'Jede Woche eine Kiste'], '大小': ['Size', 'Größe'], '1 到 2 人吃': ['For 1 to 2', 'Für 1 bis 2'], '3 到 4 人吃': ['For 3 to 4', 'Für 3 bis 4'],
  '代買日用品': ['Shopping help', 'Einkaufshilfe'], '米、油、衛生紙太重，幫您買好送來。': ['Rice, oil, tissues: we shop and bring the heavy things.', 'Reis, Öl, Papier: Wir kaufen ein und bringen die schweren Sachen.'], '跑腿一趟（東西的錢另計）': ['One trip (goods cost extra)', 'Eine Tour (Ware kostet extra)'], '要買什麼': ['What to buy', 'Was wird gebraucht'], '例如：白米一包、衛生紙一串': ['e.g. a bag of rice, tissues', 'z. B. ein Beutel Reis, Toilettenpapier'],
  '定期電話問候': ['Regular phone calls', 'Regelmäßige Anrufe'], '固定時間打電話來，聊聊天、問問平安。': ['A call at a set time, to chat and see how you are.', 'Ein Anruf zur festen Zeit, zum Plaudern und Nachfragen.'], '每週 1 次': ['Once a week', '1-mal pro Woche'], '每週 3 次': ['3 times a week', '3-mal pro Woche'], '每天 1 次': ['Every day', 'Jeden Tag'], '時段': ['Time of day', 'Tageszeit'], '上午': ['Morning', 'Vormittag'], '下午': ['Afternoon', 'Nachmittag'],
  '到府探望': ['Home visits', 'Hausbesuche'], '到家裡坐坐，陪您說話、散步。': ['Someone comes by to talk or take a walk with you.', 'Jemand kommt vorbei, zum Reden oder Spazierengehen.'], '單次 1 小時': ['One visit, 1 hour', 'Ein Besuch, 1 Stunde'],
  '陪同看醫生': ['Doctor visits', 'Arztbegleitung'], '陪您掛號、看診、拿藥，再送您回家。': ['We go with you to the doctor and pharmacy, then take you home.', 'Wir begleiten Sie zum Arzt und zur Apotheke und bringen Sie heim.'], '半天': ['Half a day', 'Halber Tag'], '一整天': ['Full day', 'Ganzer Tag'], '輪椅': ['Wheel\u00adchair', 'Rollstuhl'], '沒有輪椅': ['No', 'Ohne'], '有帶輪椅': ['Yes', 'Mit'], '哪一家醫院或診所': ['Hospital or clinic', 'Klinik oder Praxis'], '哪一天': ['Date', 'Datum'], '看診時間': ['Appointment time', 'Uhrzeit des Termins'],
  '參觀養老中心': ['Visit a care home', 'Seniorenheim ansehen'], '先去看看環境、問問費用，再慢慢決定。': ['Look around, ask about costs, decide later.', 'In Ruhe ansehen, nach Kosten fragen, später entscheiden.'], '預約參觀': ['Book a visit', 'Besichtigung buchen'], '怎麼去': ['Getting there', 'Anfahrt'], '需要接送': ['Pick me up', 'Bitte abholen'], '自己去': ['On my own', 'Ich komme selbst'], '想看哪一區或哪一家': ['Area or care home', 'Gegend oder Heim'], '例如：板橋區，還沒決定哪一家': ['e.g. Banqiao, not decided yet', 'z. B. Banqiao, noch offen'],
  '專車接送': ['Private car', 'Fahrdienst'], '到門口接您，送您到要去的地方。': ['We pick you up at your door and take you there.', 'Wir holen Sie an der Tür ab und bringen Sie ans Ziel.'], '依路程報價': ['Price by distance', 'Preis nach Strecke'], '單程或來回': ['One way or return', 'Einfach oder hin und zurück'], '來回': ['Return', 'Hin und zurück'], '單程': ['One way', 'Einfach'], '在哪裡上車': ['Pick-up address', 'Abholadresse'], '要去哪裡': ['Where to', 'Ziel'], '幾點上車': ['Pick-up time', 'Abholzeit'],
  '健檢接送': ['Health check rides', 'Fahrt zum Check-up'], '接您去做健康檢查，做完送您回家。要不要空腹，請先問醫院。': ['We take you to your health check and back. Ask the hospital first if you must not eat.', 'Wir fahren Sie zum Check-up und zurück. Fragen Sie vorher, ob Sie nüchtern sein müssen.'], '只要接送': ['Ride only', 'Nur Fahrt'], '接送，加專人陪同': ['Ride and companion', 'Fahrt mit Begleitung'], '幾點報到': ['Check-in time', 'Uhrzeit der Anmeldung'],
  '電動代步車': ['Mobility scooter', 'Elektromobil'], '先試乘，坐起來合適再決定要租還是要買。': ['Try it first, then decide to rent or buy.', 'Erst Probe fahren, dann mieten oder kaufen.'], '預約試乘': ['Book a test ride', 'Probefahrt buchen'], '想要': ['I want to', 'Ich möchte'], '還沒決定': ['Not sure yet', 'Noch offen'], '用租的': ['Rent', 'Mieten'], '用買的': ['Buy', 'Kaufen'],
  '助行車': ['Walking aid', 'Rollator'], '走路時可以扶、累了可以坐。先試走看看。': ['Hold on as you walk, sit when you are tired. Try it first.', 'Beim Gehen festhalten, bei Müdigkeit hinsetzen. Erst ausprobieren.'], '預約試用': ['Book a trial', 'Ausprobieren'], '請專人量好尺寸，挑一台坐得舒服的。': ['Get measured and find a comfortable one.', 'Maß nehmen lassen und bequem sitzen.'], '預約試坐': ['Book a fitting', 'Anpassung buchen'],
  '裝浴室扶手': ['Bathroom rails', 'Haltegriffe im Bad'], '師傅先到家裡看，再告訴您要多少錢。': ['A fitter visits first, then tells you the price.', 'Ein Handwerker kommt vorbei und nennt den Preis.'], '到府估價': ['Quote at your home', 'Angebot vor Ort'],
  '浴室止滑墊': ['Non-slip bath mat', 'Anti\u00adrutsch\u00admatte'], '鋪在浴室地上，洗澡時比較不會滑。': ['Lies on the bathroom floor and helps prevent slipping.', 'Liegt auf dem Badboden und beugt Ausrutschen vor.'], '一片': ['One mat', 'Eine Matte'],
  '居家打掃': ['House cleaning', 'Putzhilfe'], '掃地、拖地、洗浴室，高的地方也幫您擦。': ['Floors, bathroom and the high places too.', 'Böden, Bad und auch die hohen Stellen.'], '單次 3 小時': ['One time, 3 hours', 'Einmalig, 3 Stunden'],
  '份': ['portion|portions', 'Portion|Portionen'], '箱': ['box|boxes', 'Kiste|Kisten'], '人': ['person|people', 'Person|Personen'], '片': ['mat|mats', 'Matte|Matten'],
  // 生活幫手：價錢和畫面
  '店家報價': ['Price on request', 'Preis auf Anfrage'], '免費': ['Free', 'Kostenlos'], '{0} 元': ['NT${0}', 'NT$ {0}'], '{0} 元／週': ['NT${0} / week', 'NT$ {0} / Woche'], '{0} 元／月': ['NT${0} / month', 'NT$ {0} / Monat'], '{0}起': ['from {0}', 'ab {0}'],
  '一次付 {0} 元': ['One time NT${0}', 'Einmalig NT$ {0}'], '每週 {0} 元': ['weekly NT${0}', 'pro Woche NT$ {0}'], '每月 {0} 元': ['monthly NT${0}', 'pro Monat NT$ {0}'], '{0} 項由店家報價': ['{0} on request', '{0} auf Anfrage'], '，': [', ', ', '], '{0}：{1}': ['{0}: {1}', '{0}: {1}'],
  '我想訂這些，幫我看看好不好：': ['I would like to order these. What do you think?', 'Das möchte ich bestellen. Was meinst du?'], '（示範價格）': [' (sample prices)', ' (Beispielpreise)'],
  '已經複製，請貼給家人': ['Copied. Now paste it to family', 'Kopiert. Jetzt an die Familie senden'], '這台裝置不能傳送': ['This device cannot send it', 'Senden geht auf diesem Gerät nicht'],
  '即將開放': ['Coming soon', 'Bald verfügbar'], '現在還不能訂，畫面上是示範價格。': ['Orders are not open yet. Prices are samples.', 'Noch keine Bestellung möglich. Preise sind Beispiele.'],
  '我的清單': ['My list', 'Meine Liste'], '分類': ['Categories', 'Kategorien'], '生活幫手。需要什麼，按一下看看。': ['Daily help. Tap what you need.', 'Hilfe im Alltag. Tippen Sie an, was Sie brauchen.'],
  '想問政府補助，請打長照專線 1966。有人要您的提款卡或密碼，請先打 165。': ['Government care support in Taiwan: call 1966. If anyone asks for your bank card or password, call 165 first.', 'Staatliche Pflegehilfe in Taiwan: 1966. Fragt jemand nach Bankkarte oder Passwort, zuerst 165 anrufen.'],
  '方案': ['Option', 'Angebot'], '數量': ['Quantity', 'Anzahl'], '{0}數量': ['Quantity: {0}', 'Anzahl: {0}'], '少一{0}': ['Less', 'Weniger'], '多一{0}': ['More', 'Mehr'], '回去': ['Back', 'Zurück'], '放進清單': ['Add to list', 'Auf die Liste'],
  '請填「{0}」': ['Please fill in: {0}', 'Bitte ausfüllen: {0}'], '請選「{0}」': ['Please choose: {0}', 'Bitte wählen: {0}'], '請選明天以後的日子': ['Please choose tomorrow or later', 'Bitte ab morgen wählen'],
  '清單是空的': ['Your list is empty', 'Die Liste ist leer'], '先去看看需要什麼，選好會放在這裡。': ['Have a look around. What you choose appears here.', 'Schauen Sie sich um. Ihre Auswahl erscheint hier.'], '去看看': ['Look around', 'Umschauen'],
  '再選別的': ['Add more', 'Mehr auswählen'], '不要這項': ['Remove', 'Entfernen'], '不要{0}': ['Remove: {0}', 'Entfernen: {0}'], '合計': ['Total', 'Summe'], '我的清單。合計{0}': ['My list. Total: {0}', 'Meine Liste. Summe: {0}'],
  '怎麼聯絡您': ['How to reach you', 'So erreichen wir Sie'], '姓名': ['Name', 'Name'], '電話': ['Phone', 'Telefon'], '例如：0912345678': ['e.g. 0912345678', 'z. B. 0912345678'], '地址': ['Address', 'Adresse'], '備註': ['Notes', 'Notizen'], '可以不填': ['Optional', 'Freiwillig'],
  '記住我的資料。大家共用的 iPad 請不要勾。': ['Remember my details. Leave this off on a shared iPad.', 'Meine Daten merken. Auf einem gemeinsamen iPad bitte nicht ankreuzen.'], '先問家人': ['Ask family', 'Familie fragen'], '下一步': ['Next', 'Weiter'],
  '現在不用付錢。店家會先跟您確認時間和總價。': ['Nothing to pay now. The shop will confirm the time and total price first.', 'Jetzt ist nichts zu zahlen. Der Anbieter bestätigt zuerst Termin und Gesamtpreis.'],
  '可以先把清單傳給家人，一起商量。': ['You can send the list to family and talk it over.', 'Sie können die Liste der Familie schicken und besprechen.'], '傳給家人看': ['Send to family', 'An Familie senden'],
  '請填姓名': ['Please enter your name', 'Bitte Namen eingeben'], '請填完整的電話，市話要加區碼': ['Please enter the full phone number with area code', 'Bitte vollständige Nummer mit Vorwahl eingeben'], '請填地址': ['Please enter your address', 'Bitte Adresse eingeben'],
  '按「用 LINE 傳給店家」，LINE 打開後，再按一次「傳送」。': ['Tap “Send with LINE”. When LINE opens, tap send once more. The order is in Chinese for the shop.', '„Mit LINE senden“ antippen. Wenn LINE geöffnet ist, noch einmal auf Senden tippen. Die Bestellung ist für den Anbieter auf Chinesisch.'],
  '請打 {0}，照著下面的內容告訴店家。': ['Please call {0} and pass on the details below.', 'Bitte {0} anrufen und die Angaben unten durchgeben.'],
  '回去修改': ['Change', 'Ändern'], '最後一步': ['Last step', 'Letzter Schritt'], '用 LINE 傳給店家': ['Send with LINE', 'Mit LINE senden'], '打電話 {0}': ['Call {0}', '{0} anrufen'], '我傳好了': ['I have sent it', 'Ich habe gesendet'], '我打好了': ['I have called', 'Ich habe angerufen'],
  '要等店家回覆您，才算訂好。': ['Your order counts once the shop replies.', 'Die Bestellung gilt erst, wenn der Anbieter antwortet.'], '好了，請等店家回覆': ['Done. Please wait for a reply', 'Fertig. Bitte auf Antwort warten'], '單號 {0}': ['Order no. {0}', 'Nummer {0}'],
};
const LANGS = { zh: 'zh-TW', en: 'en-US', de: 'de-DE' };
let lang = 'zh';
export const locale = () => LANGS[lang];
export function setLang(l) {
  lang = LANGS[l] ? l : 'zh';
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant-TW' : lang;
  document.title = t('長青好日子');
}
export const t = (s) => (lang !== 'zh' && Object.hasOwn(D, s) && D[s][lang === 'en' ? 0 : 1]) || s;
// tr`答對 ${n} 回合` 會查「答對 {0} 回合」；帶進去的文字也會跟著翻譯
export function tr(parts, ...args) {
  if (lang === 'zh') return String.raw({ raw: parts }, ...args);
  const key = parts.reduce((a, p, i) => `${a}{${i - 1}}${p}`);
  return t(key).replace(/\{(\d)\}/g, (_, i) => t(String(args[i])));
}
export const unit = (n, u) => { const [one, many = one] = t(u).split('|'); return n === 1 ? one : many; };
export const num = (n, digits = 0) => n.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
// 店家看的訂單固定用中文
export function inChinese(fn) { const now = lang; lang = 'zh'; try { return fn(); } finally { lang = now; } }
