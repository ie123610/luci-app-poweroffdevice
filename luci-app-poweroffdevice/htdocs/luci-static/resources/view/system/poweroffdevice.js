'use strict';
'require view';
'require ui';
'require fs';

return view.extend({
	render: function() {
		var body = E([
			E('h2', {}, _('PowerOff')),
			E('p', {}, _('Turn off the power to the device you are using'))
		]);

		body.appendChild(E('hr'));
		body.appendChild(E('button', {
			'class': 'cbi-button cbi-button-action important',
			'click': ui.createHandlerFn(this, 'handlePowerOff')
		}, _('Perform Power Off')));

		return body;
	},

	handlePowerOff: function() {
		return ui.showModal(_('PowerOff Device'), [
			E('p', { 'class': 'alert-message warning' }, _('WARNING: Power off might result in a reboot on a device which not support power off.')),
			E('div', { 'class': 'right' }, [
				E('button', {
					'class': 'btn',
					'click': ui.hideModal
				}, _('Cancel')),
				' ',
				E('button', {
					'class': 'btn cbi-button-action important',
					'click': ui.createHandlerFn(this, 'handlePowerOffConfirm')
				}, _('Confirm'))
			])
		]);
	},

	handlePowerOffConfirm: function() {
		ui.hideModal();

		var status = E('div', {}, [
			E('p', {}, _('The device may have powered off. If not, check manually.'))
		]);

		ui.showModal(_('PowerOffing...'), [
			status,
			E('div', { 'class': 'right' }, [
				E('button', {
					'class': 'btn',
					'click': ui.hideModal
				}, _('OK'))
			])
		]);

		function setStatus(nodes) {
			while (status.firstChild)
				status.removeChild(status.firstChild);
			for (var i = 0; i < nodes.length; i++)
				status.appendChild(nodes[i]);
		}

		return fs.exec('/sbin/poweroff').then(function(res) {
			if (res && res.code == 0) {
				setStatus([
					E('p', {}, _('Power off requested.')),
					E('p', {}, _('The device may have powered off. If not, check manually.'))
				]);
				return;
			}

			var out = res ? (res.stderr || res.stdout || '') : '';
			var msg = out.trim();
			if (!msg && res)
				msg = _('Exit code: %d').format(res.code);
			if (!msg)
				msg = _('Unknown error');

			setStatus([
				E('p', { 'class': 'alert-message error' }, _('Execution failed')),
				E('p', {}, msg)
			]);
		}).catch(function(e) {
			var msg = (e && e.message) ? e.message : String(e);
			setStatus([
				E('p', { 'class': 'alert-message error' }, _('Execution failed')),
				E('p', {}, msg)
			]);
		});
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});