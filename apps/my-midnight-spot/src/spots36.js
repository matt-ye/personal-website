// One table names, orders and groups every camera spot. A spot is a real place or
// the subject the picture shows. IDs left out keep their pose for cuts and old
// links but get no button. Rows: wide shots, landmarks, streets and water.
export const spots = {
  taipei: [
    [
      ['hill', '望象山', 'Toward Elephant Mountain'],
      ['street', '象山看 101', '101 from Elephant Mountain'],
      ['air', '信義計畫區', 'Xinyi District'],
    ],
    [
      ['closeup', '101 塔節', '101 tiers'],
      ['mirror', '帷幕映花火', 'Fireworks in the glass'],
      ['bridge', '信義空橋', 'Xinyi Skywalk'],
    ],
    [
      ['avenue', '信義路五段', 'Xinyi Road Sec. 5'],
      ['junction', '信義區路口', 'Xinyi crossings'],
    ],
  ],
  tamsui: [
    [
      ['hill', '淡江大橋', 'Danjiang Bridge'],
      ['air', '淡水河口', 'Tamsui estuary'],
      ['junction', '淡水岸望大橋', 'Bridge from Tamsui'],
    ],
    [
      ['closeup', '大橋主塔', 'Bridge pylon'],
      ['bridge', '情人橋', "Lovers' Bridge"],
      ['north', '淡水橋頭', 'Tamsui bridgehead'],
      ['south', '八里橋頭', 'Bali bridgehead'],
    ],
    [
      ['street', '漁人碼頭', "Fisherman's Wharf"],
      ['marina', '漁人碼頭泊船', 'Wharf marina'],
      ['ferry', '渡輪過橋', 'Ferry under the bridge'],
      ['avenue', '八里左岸', 'Bali Left Bank'],
      ['mangrove', '挖子尾紅樹林', 'Waziwei mangroves'],
      ['boulevard', '中正路二段', 'Zhongzheng Road Sec. 2'],
    ],
  ],
  penghu: [
    [
      ['hill', '觀音亭花火', 'Guanyinting fireworks'],
      ['air', '觀音亭海灣', 'Guanyinting bay'],
      ['junction', '馬公市區', 'Magong city'],
      ['ferry', '外海望馬公', 'Magong from the sea'],
    ],
    [
      ['street', '觀音亭', 'Guanyinting Temple'],
      ['closeup', '西瀛虹橋拱', 'Xiying Bridge arches'],
      ['bridge', '虹橋橋面', 'On Xiying Bridge'],
      ['formation', '無人機燈光秀', 'Drone light show'],
    ],
    [
      ['mirror', '虹橋倒影', 'Bridge reflection'],
      ['north', '北堤橋口', 'North pier'],
      ['south', '南堤橋口', 'South pier'],
    ],
  ],
  dadaocheng: [
    [
      ['hill', '大稻埕花火', 'Dadaocheng fireworks'],
      ['air', '大稻埕上空', 'Above Dadaocheng'],
      ['mangrove', '淡水河兩岸', 'Both banks of the Tamsui'],
    ],
    [
      ['north', '台北橋', 'Taipei Bridge'],
      ['marina', 'PIER 5 市集', 'PIER 5 market'],
      ['dihua', '迪化街', 'Dihua Street'],
    ],
    [
      ['boulevard', '碼頭看花火', 'Fireworks from the wharf'],
      ['night31', '逛 PIER 5', 'Strolling PIER 5'],
      ['ferry', '大稻埕船席', 'Dadaocheng berths'],
      ['traffic31', '台北橋車流', 'Taipei Bridge traffic'],
      ['south', '三重河岸', 'Sanchong riverside'],
    ],
  ],
  sunmoon: [
    [
      ['hill', '水社花火', 'Shuishe fireworks'],
      ['air', '水社聚落', 'Shuishe village'],
      ['mangrove', '日月潭全景', 'All of Sun Moon Lake'],
      ['boulevard', '日月行館望潭', 'Lake from The Wen Wan'],
    ],
    [
      ['closeup', '水社碼頭', 'Shuishe Pier'],
      ['north', '涵碧半島', 'Hanbi Peninsula'],
      ['south', '拉魯島', 'Lalu Island'],
    ],
    [
      ['marina', '水社浮排碼頭', 'Shuishe pontoons'],
      ['ferry', '遊湖船入港', 'Lake boat coming in'],
      ['mirror', '潭面映花火', 'Fireworks on the lake'],
    ],
  ],
  npm: [
    [
      ['hill', '南院花火', 'Southern Branch fireworks'],
      ['air', '濃墨與飛白', 'Ink and brush curves'],
    ],
    [
      ['closeup', '飛白館', 'Feibai wing'],
      ['ink34', '墨韻樓', 'Moyun wing'],
      ['arch34', '至美橋', 'Zhimei Bridge'],
    ],
    [
      ['lake34', '至善湖', 'Zhishan Lake'],
      ['dance34', '至善湖水舞', 'Zhishan Lake fountains'],
      ['north37', '至德湖', 'Zhide Lake'],
    ],
  ],
  dream: [
    [
      ['hill', '夢時代花火', 'Dream Mall fireworks'],
      ['air', '夢時代街區', 'Dream Mall district'],
      ['sky37', '摩天輪與 85 大樓', 'Wheel and 85 Sky Tower'],
    ],
    [
      ['closeup', '高雄之眼', 'Kaohsiung Eye'],
      ['bridge', '屋頂摩天輪', 'Rooftop Ferris wheel'],
      ['cab32', '高雄之眼座艙', 'Kaohsiung Eye gondolas'],
    ],
    [
      ['whale32', '時代大道', 'Times Boulevard'],
      ['rail37', '輕軌夢時代站', 'Dream Mall tram stop'],
    ],
  ],
  love: [
    [
      ['skyline', '亞灣花火', 'Asia New Bay fireworks'],
      ['hill', '高流花火', 'Music Center fireworks'],
      ['air', '高流上空', 'Above the Music Center'],
      ['harborView', '85 大樓與旅運中心', '85 Sky Tower and terminal'],
    ],
    [
      ['closeup', '海音館與音浪塔', 'Hai-Yin Hall and wave towers'],
      ['tower85', '85 大樓', '85 Sky Tower'],
      ['gate85', '85 大樓門洞', '85 Sky Tower archway'],
      ['terminal', '高雄港旅運中心', 'Kaohsiung Port terminal'],
      ['pier28', '旅運中心登船廊', 'Terminal boarding deck'],
    ],
    [
      ['marina', '海風廣場', 'Sea Breeze Plaza'],
      ['ferry', '珊瑚礁群', 'Coral Zone'],
      ['south', '鯨魚堤岸', 'Whale Bank'],
      ['north', '輕軌過愛河灣', 'Tram at Love River Bay'],
      ['mirror', '愛河灣倒影', 'Love River Bay reflection'],
    ],
  ],
  eda: [
    [
      ['hill', '義大花火', 'E-DA fireworks'],
      ['air', '義大山城', 'E-DA hillside'],
    ],
    [
      ['closeup', '義大摩天輪', 'E-DA Ferris wheel'],
      ['park33', '聖托里尼山城', 'Santorini village'],
      ['troy33', '特洛伊城堡', 'Troy castle'],
      ['hotel37', '義大皇家酒店', 'E-DA Royal Hotel'],
    ],
    [
      ['lawn33', '義大大草坪', 'E-DA great lawn'],
      ['mall33', '義大購物廣場', 'E-DA outlet mall'],
      ['campus37', '義守大學', 'I-Shou University'],
    ],
  ],
}
