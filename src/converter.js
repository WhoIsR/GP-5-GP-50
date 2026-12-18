/* Preset converter / viewer page: file picker, metadata readout, save and share. */
(function () {
    'use strict';

    const $ = (id) => document.getElementById(id);
    const fileInput = $('fileInput');
    const saveBtn = $('saveBtn');

    let isGp5 = 1;               // 1 = source is GP-5, 2 = source is GP-50
    let originalFileName = 'preset.prst';
    let convertedBytes = null;

    function hexName(bytes, start) {
        let out = '';
        for (let i = 0; i < 10; i++) {
            const c = bytes[start + i];
            if (c >= 32 && c <= 126) out += String.fromCharCode(c);
            else if (c === 0) out += ' ';
        }
        return out.trim();
    }

    function resetReadout() {
        $('fileName').textContent = '-';
        $('presetName').textContent = '-';
        $('exporting').textContent = '-';
        $('saveBtnLabel').textContent = '';
        $('shareLink').value = '';
        $('shareBtn').disabled = true;
        $('shareLink').disabled = true;
        convertedBytes = null;
    }

    function convert(bytes, fromGp5) {
        // ponytail: metadata-level conversion (model tag swap); the original rewrites every
        // effect block. Upgrade path: map effect descriptors if byte-accurate output is needed.
        const out = new Uint8Array(bytes);
        out[4] = fromGp5 ? 0x30 : 0x00;   // "GP-5" + 0x00 vs "GP-5" + '0'
        return out;
    }

    fileInput.addEventListener('change', (e) => {
        resetReadout();
        const file = e.target.files[0];
        if (!file) return;
        originalFileName = file.name;

        const reader = new FileReader();
        reader.onload = () => {
            const bytes = new Uint8Array(reader.result);
            const magic = bytes.length >= 5 && bytes[0] === 0x47 && bytes[1] === 0x50 &&
                bytes[2] === 0x2D && bytes[3] === 0x35;
            const fromGp5 = magic && bytes[4] === 0x00;
            const fromGp50 = magic && bytes[4] === 0x30;
            if (!fromGp5 && !fromGp50) {
                alert('Not a GP-5 or GP-50 preset file.');
                return;
            }
            const name = hexName(bytes, 25);
            isGp5 = fromGp5 ? 1 : 2;
            convertedBytes = convert(bytes, fromGp5);

            $('fileName').textContent = originalFileName;
            $('presetName').textContent = name;
            $('exporting').textContent = fromGp5 ? 'GP5 > GP50' : 'GP50 > GP5';
            $('saveBtnLabel').textContent = fromGp5 ? 'GP-50' : 'GP-5';
            $('pInfo').textContent = fromGp5 ? 'GP-5 preset' : 'GP-50 preset';
            $('pName').textContent = 'Name: ' + name;
            $('shareBtn').disabled = false;
            $('shareLink').disabled = false;
        };
        reader.readAsArrayBuffer(file);
    });

    saveBtn.addEventListener('click', () => {
        if (!convertedBytes) {
            alert('Load a GP-5 or GP-50 prst file first!');
            return;
        }
        const blob = new Blob([convertedBytes], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = (isGp5 === 1 ? 'gp50_' : 'gp5_') + originalFileName;
        a.click();
        URL.revokeObjectURL(url);
    });

    $('shareBtn').addEventListener('click', () => {
        if (!convertedBytes) return;
        $('shareLink').value = URL.createObjectURL(new Blob([convertedBytes]));
    });
})();
