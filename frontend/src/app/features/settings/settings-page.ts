import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Icon } from '../../shared/ui/icon';

@Component({
  selector: 'app-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  templateUrl: './settings-page.html',
})
export class SettingsPage {}
