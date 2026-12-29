export const zh = {
  art:'艺术码', pattern:'背景图案', coffee:'咖啡杯', car:'复古车', upload:'上传图片', custom:'自选图片',
  artDrop:'拖放或粘贴图片，居中裁成正方形', strength:'图案强度', safer:'更易扫', vivid:'更像原图',
  checking:'正在验码…', verified:'原图与缩略图均已验码', adjusted:'已降低至 {n}% 并通过验码',
  unreadable:'验码未通过，请缩短内容或更换背景。', artLimit:'内容超出高容错码容量，请缩短文字。',
  proof:'分享或印刷前，请用手机试扫。', artDrag:'用作艺术码背景', loadingArt:'正在读取背景…',
  title: '方码', create: '生成二维码', read: '识别二维码', local: '仅在本机处理',
  source: '网址或文本', clear: '清空', hint: '输入网址，或粘贴任意一段文字…',
  example: '填入示例', bytes: '字节', ink: '二维码颜色', colors: ['墨黑','松绿','深蓝','靛紫','酒红'],
  correction: '容错级别', standard: '标准', strong: '增强', max: '最高',
  preview: '实时预览', demo: '示例预览', zoom: '放大查看', save: '下载 PNG',
  saveHint: '可右键或长按图片保存', close: '关闭', imageAlt: '生成的二维码',
  tooLong: '内容超过当前二维码容量，请缩短文字或降低容错级别。', invalid: '无法生成二维码，请检查输入。',
  photo: '二维码图片', drop: '拖入二维码图片', paste: '或按 {key} 粘贴截图', browse: '选择图片',
  formats: 'PNG、JPEG、WebP · 最大 12 MB', replace: '更换图片', decoded: '识别结果',
  waiting: '识别出的文字会显示在这里', loading: '正在识别…', copy: '复制文本', copied: '已复制',
  manual: '已选中文字，请手动复制。', regenerate: '用此文本生成', failed: '未发现二维码，请尝试更清晰的图片或裁剪后重试。',
  badFile: '无法读取图片，请选择 PNG、JPEG 或 WebP 文件。', big: '图片过大，请使用不超过 12 MB、2400 万像素的图片。',
  timeout: '识别超时，请裁剪二维码后重试。', binary: '二维码没有可读取的文本。', replaceTitle: '上传或粘贴另一张图片以替换',
  switcher: '二维码工具', scanner: '识别此图', reset: '移除图片'
}
export type Messages = typeof zh
const en: Messages = {
  art:'Art QR', pattern:'Background', coffee:'Coffee', car:'Classic car', upload:'Upload', custom:'Your image',
  artDrop:'Drop or paste an image. Cropped to a centered square.', strength:'Image strength', safer:'Easier to scan', vivid:'More detail',
  checking:'Checking…', verified:'Original and thumbnail verified', adjusted:'Verified at reduced strength ({n}%)',
  unreadable:'Verification failed. Shorten the text or change the image.', artLimit:'Too long for high error correction. Shorten the text.',
  proof:'Test with your phone before sharing or printing.', artDrag:'Use as Art QR background', loadingArt:'Loading image…',
  title: 'Square QR', create: 'Create QR', read: 'Read QR', local: 'Processed on device',
  source: 'URL or text', clear: 'Clear', hint: 'Type a URL or paste some text…',
  example: 'Use example', bytes: 'bytes', ink: 'QR color', colors: ['Ink','Pine','Blue','Indigo','Berry'],
  correction: 'Error correction', standard: 'Standard', strong: 'High', max: 'Max',
  preview: 'Live preview', demo: 'Example', zoom: 'Enlarge', save: 'Save PNG',
  saveHint: 'Right-click or hold the image to save', close: 'Close', imageAlt: 'Generated QR code',
  tooLong: 'Content too long. Shorten it or lower error correction.', invalid: 'Cannot generate a code. Check your text.',
  photo: 'QR image', drop: 'Drop a QR image here', paste: 'or press {key} to paste a screenshot', browse: 'Choose image',
  formats: 'PNG, JPEG, WebP · Up to 12 MB', replace: 'Replace image', decoded: 'Decoded text',
  waiting: 'Your decoded text will appear here', loading: 'Reading…', copy: 'Copy text', copied: 'Copied',
  manual: 'Text selected. Copy it manually.', regenerate: 'Create from text', failed: 'No QR code found. Try a clearer image or crop the code.',
  badFile: 'Cannot read image. Choose a PNG, JPEG or WebP file.', big: 'Use an image up to 12 MB and 24 megapixels.',
  timeout: 'Reading timed out. Crop the code and try again.', binary: 'The code contains no readable text.', replaceTitle: 'Choose or paste another image to replace',
  switcher: 'QR tools', scanner: 'Read this image', reset: 'Remove image'
}
const ja: Messages = {
  art:'アートQR', pattern:'背景', coffee:'コーヒー', car:'クラシックカー', upload:'画像を選択', custom:'選択した画像',
  artDrop:'ドロップ・貼り付け可。中央を正方形に切り抜きます。', strength:'画像の強さ', safer:'読みやすさ', vivid:'原画優先',
  checking:'検証中…', verified:'原寸と縮小画像の検証に成功', adjusted:'強さを {n}% に下げて検証に成功',
  unreadable:'検証できません。短い内容や別の画像でお試しください。', artLimit:'誤り訂正レベル H の容量を超えています。',
  proof:'共有・印刷前にスマホでお試しください。', artDrag:'背景に設定', loadingArt:'画像の読み込み中…',
  title: '方碼', create: 'QR コード作成', read: '読み取り', local: '端末内で処理',
  source: 'URL またはテキスト', clear: 'クリア', hint: 'URL またはテキストを入力…',
  example: '例を入力', bytes: 'バイト', ink: 'コードの色', colors: ['墨黒','松緑','青','藍','ワイン'],
  correction: '誤り訂正', standard: '標準', strong: '強', max: '最高',
  preview: 'プレビュー', demo: 'サンプル', zoom: '拡大表示', save: 'PNG 保存',
  saveHint: '右クリックまたは長押しで画像を保存', close: '閉じる', imageAlt: '作成した QR コード',
  tooLong: '文字数を減らすか、誤り訂正レベルを下げてください。', invalid: '入力内容を確認してください。',
  photo: 'QR コード画像', drop: '画像をドロップ', paste: 'または {key} で画像を貼り付け', browse: '画像を選択',
  formats: 'PNG、JPEG、WebP · 最大 12 MB', replace: '画像を変更', decoded: '読み取り結果',
  waiting: '読み取ったテキストがここに表示されます', loading: '読み取り中…', copy: 'コピー', copied: 'コピー済み',
  manual: '選択した文字を手動でコピーしてください。', regenerate: 'この内容で作成', failed: '検出できません。鮮明な画像か切り抜いた画像で再試行してください。',
  badFile: 'PNG、JPEG または WebP の画像を選択してください。', big: '12 MB かつ 2400 万画素以内の画像を使用してください。',
  timeout: '時間切れです。コードを切り抜いて再試行してください。', binary: '読み取れる文字がありません。', replaceTitle: '別の画像を選択または貼り付けて置き換えます',
  switcher: 'QR ツール', scanner: 'この画像を読み取る', reset: '画像を削除'
}

declare global {
  interface Window {
    willdeep?: {
      getContext?: () => {locale?: string} | null
      clipboard?: {write: (text: string) => Promise<unknown>}
    }
  }
}
export function locale() {
  const lang = window.willdeep?.getContext?.()?.locale || navigator.language
  if (lang.startsWith('zh')) return {lang:'zh-Hans', t:zh}
  if (lang.startsWith('ja')) return {lang:'ja', t:ja}
  return {lang:'en', t:en}
}
