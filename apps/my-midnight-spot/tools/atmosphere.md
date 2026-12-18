# 信義夜空與殘煙的開源參考

以下是第七版的設計取捨。上游連結指向開發分支，手機成本為工程判斷，實機幀率未確認。

| 參考原始碼 | 可借鑑的做法與取捨 |
| --- | --- |
| [Three.js Sky](https://github.com/mrdoob/three.js/blob/dev/examples/jsm/objects/Sky.js) 與 [體積雲範例](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_volume_cloud.html) | Sky 用可平鋪的雜訊紋理，適合隨風平移。體積雲則沿視線反覆取樣 3D 紋理。手機先用天空著色器取樣平面雜訊，避開大面積逐步積分。 |
| [Three.js 霧效片段著色器](https://github.com/mrdoob/three.js/blob/dev/src/renderers/shaders/ShaderChunk/fog_fragment.glsl.js) | 指數平方霧的混色量隨視深增加。為保留遠山輪廓，把霞光集中在天空近地平線處，控制全景霧密度。 |
| [Drei Cloud](https://github.com/pmndrs/drei/blob/master/src/core/Cloud.tsx) | 把朝向鏡頭的透明平面合批、依距離排序並關閉深度寫入。適合局部殘煙。手機還要限制煙片數量與覆蓋面積，避免同一像素反覆混色。 |
| [Three.js 點精靈範例](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_points_sprites.html) | 加色混合適合亮火星。殘煙則保留遮擋測試，依鄰近煙火的時間與顏色短暫提亮，避免堆疊成常亮白團。 |

[Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE) 與 [Drei](https://github.com/pmndrs/drei/blob/master/LICENSE) 的程式碼皆採 MIT 授權。若複製程式碼或其重要部分，須保留著作權與授權聲明。Drei 另行載入的雲圖授權未確認，建議自行產生紋理。
