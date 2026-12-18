/* Behaviour for the GP-5 / GP-50 editor pages (disconnected / locked initial view). */
(function () {
    'use strict';

    const body = document.body;
    const $ = (id) => document.getElementById(id);

    function log(text, level) {
        const el = $('status_text');
        if (!el) return;
        el.textContent = text;
        el.dataset.level = level || 'info';
    }

    function setConnState(s) {
        body.dataset.conn = s;
        const labels = { disconnected: 'Not connected', connecting: 'Connecting…', syncing: 'Syncing…' };
        const connLabel = $('conn_label');
        if (connLabel && labels[s]) connLabel.textContent = labels[s];
        const connectBtn = $('btn_connect');
        if (connectBtn) connectBtn.disabled = s !== 'disconnected';
    }

    /* Default patch values shown before a pedal is connected (same defaults the original loads). */
    const DEFAULT_TOGGLES = ['nr_p0_toggle', 'pre_p0_toggle', 'pre_p1_toggle', 'dst_p0_toggle', 'dst_p1_toggle',
        'dst_p2_toggle', 'amp_p0_toggle', 'amp_p1_toggle', 'amp_p2_toggle', 'cab_p0_toggle', 'eq_p5_toggle',
        'mod_p0_toggle', 'mod_p1_toggle', 'mod_p2_toggle', 'dly_p0_toggle', 'dly_p1_toggle', 'dly_p2_toggle',
        'rvb_p0_toggle', 'rvb_p2_toggle', 'ns_p0_toggle', 'ns_p1_toggle', 'ns_p2_toggle', 'ns_p3_toggle', 'ns_p4_toggle'];
    const DEFAULT_RANGES = {
        nr_p0_value: '20', pre_p0_value: '20', dst_p0_value: '40', dst_p1_value: '70', amp_p0_value: '30',
        mod_p1_value: '0.5', dly_p0_value: '20', dly_p1_value: '500', dly_p2_value: '30', dly_p4_value: '0',
        rvb_p0_value: '30', rvb_p4_value: '0', rvb_p6_value: '0'
    };
    for (const id of DEFAULT_TOGGLES) { const el = $(id); if (el) el.checked = true; }
    for (const [id, v] of Object.entries(DEFAULT_RANGES)) { const el = $(id); if (el) el.value = v; }

    /* Live mode toggle (body.live-mode drives the CSS layout switch). */
    const liveSwitch = $('live_switch');
    function setLiveMode(on) {
        body.classList.toggle('live-mode', !!on);
        if (liveSwitch) liveSwitch.checked = !!on;
        try { localStorage.setItem('gp5.live', on ? '1' : '0'); } catch (e) { /* storage unavailable */ }
    }
    if (liveSwitch) {
        liveSwitch.addEventListener('change', () => setLiveMode(liveSwitch.checked));
    }
    let wantLive = false;
    try { wantLive = localStorage.getItem('gp5.live') === '1'; } catch (e) { /* storage unavailable */ }
    if (new URLSearchParams(location.search).get('live') === '1') wantLive = true;
    setLiveMode(wantLive);

    /* Parameter sliders keep their readout in sync when the editor is unlocked. */
    document.addEventListener('input', (e) => {
        const t = e.target;
        const m = /^(.*)_p(\d+)_value$/.exec(t.id || '');
        if (!m) return;
        const out = $(`${m[1]}_p${m[2]}_output`);
        if (out) out.textContent = t.value;
    });

    /* Connect: same prompts and messages as the original; an actual pedal sync needs the hardware. */
    const isUsb = document.documentElement.dataset.transport === 'usb';
    const SERVICE_UUID = '03b80e5a-ede8-4b33-a751-6ce34ec4c700';
    const TEXT = isUsb ? {
        unsupported: 'Web MIDI is not available in this browser. Use Chrome or Edge on desktop or Android.',
        idle: 'Not connected. Plug the GP-5 / GP-50 with a USB data cable and press Connect.'
    } : {
        unsupported: 'Web Bluetooth is not available in this browser. Use Chrome / Edge on desktop or Android, or Bluefy on iPhone.',
        idle: 'Not connected. Turn on Bluetooth on the GP-5 / GP-50 and press Connect.'
    };

    const btnConnect = $('btn_connect');
    if (btnConnect) {
        btnConnect.addEventListener('click', async () => {
            if (isUsb) {
                if (!navigator.requestMIDIAccess) {
                    log(TEXT.unsupported, 'error');
                    return;
                }
                try {
                    setConnState('connecting');
                    log('Looking for the pedal on USB…');
                    const access = await navigator.requestMIDIAccess({ sysex: true });
                    const isPedal = (port) => /GP-?5/i.test(port.name || '');
                    const inputs = Array.from(access.inputs.values()).filter(isPedal);
                    const outputs = Array.from(access.outputs.values()).filter(isPedal);
                    if (!inputs.length || !outputs.length) {
                        const ports = Array.from(access.inputs.values()).map((p) => p.name).join(', ');
                        throw new Error('No GP-5 / GP-50 found on USB' + (ports ? ' (MIDI ports: ' + ports + ')' : '') + '. Check the cable and that the pedal is on.');
                    }
                    setConnState('disconnected');
                    log('Found ' + inputs[0].name + '. Pedal syncing is not available in this offline rebuild.', 'info');
                } catch (err) {
                    setConnState('disconnected');
                    log('Error: ' + (err.message || err), 'error');
                }
                return;
            }
            if (!navigator.bluetooth) {
                log(TEXT.unsupported, 'error');
                return;
            }
            try {
                setConnState('connecting');
                log('Searching BLE device…');
                const device = await navigator.bluetooth.requestDevice({ filters: [{ services: [SERVICE_UUID] }] });
                log('Connecting to ' + (device.name || 'pedal') + '…');
                const server = await device.gatt.connect();
                await server.getPrimaryService(SERVICE_UUID);
                setConnState('disconnected');
                log('Found ' + (device.name || 'pedal') + '. Pedal syncing is not available in this offline rebuild.', 'info');
            } catch (err) {
                const cancelled = err && err.name === 'NotFoundError';
                setConnState('disconnected');
                log(cancelled ? 'Connection cancelled.' : 'Error: ' + (err.message || err), cancelled ? 'info' : 'error');
            }
        });
    }

    /* Initial status line matches the original's support check. */
    const supported = isUsb ? !!navigator.requestMIDIAccess : !!navigator.bluetooth;
    if (!supported) {
        body.classList.add('no-bluetooth');
        log(TEXT.unsupported, 'error');
    } else {
        log(TEXT.idle, 'info');
    }
})();
