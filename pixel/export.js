'use strict';

function attachExport(render, name, status) {
  const save = document.querySelector('#save');
  const share = document.querySelector('#share');
  const note = document.querySelector('#fallback');
  let supportsFiles = false;
  try {
    supportsFiles = Boolean(navigator.share && navigator.canShare?.({
      files: [new File([''], name, {type:'image/png'})]
    }));
  } catch {}
  const canCopy = !!(navigator.clipboard?.write && window.ClipboardItem);
  if (!supportsFiles) {
    share.querySelector('span').textContent = canCopy ? '画像コピー' : 'URLコピー';
  }
  save.addEventListener('click', () => {
    note.hidden = true;
    try {
      const data = render().toDataURL('image/png');
      if (!data.startsWith('data:image/png')) throw Error();
      const link = document.createElement('a');
      link.download = name;
      link.href = data;
      document.body.append(link);
      link.click();
      link.remove();
    } catch {
      note.textContent = '画像を保存できませんでした。もう一度お試しください。';
      note.hidden = false;
    }
  });
  share.addEventListener('click', async () => {
    note.hidden = true;
    share.disabled = true;
    const makeBlob = () => new Promise((resolve, reject) =>
      render().toBlob(blob => blob ? resolve(blob) : reject(Error()), 'image/png')
    );
    try {
      if (supportsFiles) {
        const file = new File([await makeBlob()], name, {type:'image/png'});
        await navigator.share({files:[file]});
      } else if (canCopy) {
        await navigator.clipboard.write([new ClipboardItem({'image/png': makeBlob()})]);
        status('画像をコピーしました');
      } else {
        await navigator.clipboard.writeText(new URL('./', location.href).href);
        status('このページのURLをコピーしました');
      }
    } catch (e) {
      if (e.name === 'AbortError') return;
      note.textContent = 'このブラウザでは共有できません。「PNGで保存」から画像を保存できます。';
      note.hidden = false;
    } finally {
      share.disabled = false;
    }
  });
}
