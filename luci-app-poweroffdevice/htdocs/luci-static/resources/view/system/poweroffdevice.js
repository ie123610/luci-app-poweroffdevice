'use strict';
'require view';
'require ui';
'require fs';

return view.extend({
	render: function() {
		var body = E([
			E('h2', {}, _('Power Off')),
			E('p', {}, _('Turns off the power to your device'))
		]);

		body.appendChild(E('hr'));
		body.appendChild(E('button', {
			'class': 'cbi-button cbi-button-action important',
			'click': ui.createHandlerFn(this, 'handlePowerOff')
		}, _('Perform power off')));

		return body;
	},

	handlePowerOff: function() {
		return ui.showModal(_('Power off device'), [
			E('div', { 'class': 'alert-message warning' }, [
				E('p', {}, _('Warning: Power off will make the device unreachable until it is manually turned on again.')),
				E('p', {}, _('On devices that do not support power off, it may reboot instead.'))
			]),
			E('div', { 'class': 'right' }, [
				E('button', {
					'class': 'btn',
					'click': ui.hideModal
				}, _('Cancel')),
				' ',
				E('button', {
					'class': 'btn cbi-button-action important',
					'click': ui.createHandlerFn(this, 'handlePowerOffConfirm')
				}, _('Continue'))
			])
		]);
	},

	handlePowerOffConfirm: function() {
		ui.hideModal();

		var status = E('div', {}, [
			E('p', {}, _('Requesting power off…'))
		]);

		ui.showModal(_('Powering off…'), [
			status,
			E('div', { 'class': 'right' }, [
				E('button', {
					'class': 'btn',
					'click': ui.hideModal
				}, _('OK'))
			])
		]);

		function appendError(msg) {
			status.appendChild(E('div', { 'class': 'alert-message error' }, [
				E('p', {}, _('Execution failed')),
				E('p', {}, msg)
			]));
		}

		return fs.exec('/sbin/poweroff').then(function(res) {
			if (res && res.code == 0) {
				status.appendChild(E('p', { 'class': 'alert-message info' }, _('Power off requested.')));
				return;
			}

			var out = res ? (res.stderr || res.stdout || '') : '';
			var msg = out.trim();
			if (!msg && res)
				msg = _('Exit code: %d').format(res.code);
			if (!msg)
				msg = _('Unknown error');

			appendError(msg);
		}).catch(function(e) {
			var msg = (e && e.message) ? e.message : String(e);
			appendError(msg);
		});
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});