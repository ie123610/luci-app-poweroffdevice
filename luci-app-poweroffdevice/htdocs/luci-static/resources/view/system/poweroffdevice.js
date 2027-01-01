'use strict';
'require view';
'require fs';
'require ui';
'require uci';

return view.extend({
	load: function() {
		return uci.changes();
	},

	render: function(changes) {
		var body = E([
			E('h2', _('Poweroff')),
			E('p', {}, _('Powers off the operating system of your device'))
		]);

		for (var config in (changes || {})) {
			body.appendChild(E('p', { 'class': 'alert-message warning' },
				_('Warning: There are unsaved changes that will get lost on poweroff!')));
			break;
		}

		body.appendChild(E('hr'));
		body.appendChild(E('button', {
			'class': 'cbi-button cbi-button-action important',
			'click': ui.createHandlerFn(this, 'handleConfirmPoweroff')
		}, _('Perform poweroff')));

		return body;
	},

	handleConfirmPoweroff: function(ev) {
		return ui.showModal(_('Confirm Poweroff'), [
			E('p', {}, _('This will immediately power off the device. Unsaved changes will be lost, and the device will need to be manually turned on again.')),
			E('div', { 'class': 'right' }, [
				E('button', {
					'class': 'btn',
					'click': ui.hideModal
				}, _('Cancel')),
				' ',
				E('button', {
					'class': 'btn cbi-button-action important',
					'click': ui.createHandlerFn(this, 'handleDoPoweroff')
				}, _('Continue'))
			])
		]);
	},

	handleDoPoweroff: function(ev) {
		ui.hideModal();

		return fs.exec('/sbin/poweroff').then(function(res) {
			if (res.code != 0) {
				ui.addNotification(null, E('p', _('The poweroff command failed with code %d').format(res.code)));
				L.raise('Error', 'Poweroff failed');
			}

			ui.showModal(_('Powering off…'), [
				E('p', { 'class': 'spinning' }, _('Waiting for device to power off...'))
			]);

			window.setTimeout(function() {
				ui.showModal(_('Powering off…'), [
					E('p', { 'class': 'spinning alert-message warning' },
						_('Device still on? You may need to power it off manually.'))
				]);
			}, 60000);
		})
		.catch(function(e) {
			ui.addNotification(null, E('p', e.message));
		});
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});