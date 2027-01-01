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

		ui.showModal(_('PowerOffing...'), [
			E('p', {}, _('The device may have powered off. If not, check manually.')),
			E('div', { 'class': 'right' }, [
				E('button', {
					'class': 'btn',
					'click': ui.hideModal
				}, _('OK'))
			])
		]);

		return fs.exec('/sbin/poweroff').catch(function(e) {
			ui.hideModal();
			ui.addNotification(null, E('p', {}, _('PowerOff failed')));
		});
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});