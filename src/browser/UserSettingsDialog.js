/*Copyright (C) 2019-2022 The Xanado Project https://github.com/cdot/Xanado
  License MIT. See README.md at the root of this distribution for full copyright
  and license information. Author Crawford Currie http://c-dot.co.uk*/

/**
 * Dialog for user settings.
 */
import { Dialog } from "./Dialog.js";

class UserSettingsDialog extends Dialog {

  constructor(options) {
    super("UserSettingsDialog", $.extend({
      title: $.i18n("Options")
    }, options));

    // Known users, got afresh from /users each time the
    // dialog is opened
    this.users = [];
  }

  // @override
  createDialog() {
    return super.createDialog()
    .then(() => {
      const ui = this.options.ui;
      const $layout = this.$dlg.find('[name=layout]');
      //const $jqt = this.$dlg.find("[name=jqTheme]");
      const $locale = this.$dlg.find('[name=language]');

      return Promise.all([
        ui.promiseLayouts()
        .then(layouts => layouts
              .forEach(css => $layout.append(`<option>${css}</option>`))),
        ui.promiseLocales()
        .then(locales => locales
              .filter(d => d !== "qqq")
              .forEach(lan => $locale.append(`<option>${lan}</option>`)))
      ]);
    });
  }

  // @override
  openDialog() {
    return super.openDialog()
    .then(() => {
      const ui = this.options.ui;

      ui.getSetting("language")
      .then(lingo => this.$dlg.find("select[name=language]")
            .val(lingo)
            .selectmenu("refresh"));

      ui.getSetting("layout")
      .then(layout => this.$dlg.find("select[name=layout]")
            .val(layout)
            .selectmenu("refresh"));

      ui.getSetting("jqTheme")
      .then(theme => this.$dlg.find("select[name=jqTheme]")
            .val(theme)
            .selectmenu("refresh"));

      this.$dlg.find('input[type=checkbox]')
      .each(function() {
        ui.getSetting(this.name)
        .then(val => $(this).prop("checked", val === "true")
              .checkboxradio("refresh"));
      });
      // Notification requires https
      this.$dlg.find(".require-https").toggle(ui.usingHttps === true);
    });
  }
}

export { UserSettingsDialog }
