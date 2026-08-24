import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type AvatarTone = 'primary' | 'accent';
export type AvatarSize = 'sm' | 'lg';

@Component({
  selector: 'app-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ initials() }}`,
  host: {
    class: 'avatar',
    '[class.avatar--sm]': "size() === 'sm'",
    '[class.avatar--lg]': "size() === 'lg'",
    '[class.avatar--primary]': "tone() === 'primary'",
    '[class.avatar--accent]': "tone() === 'accent'",
  },
  // 2 consumidores (features/clients, layout) — global, em src/styles/_components.scss.
})
export class Avatar {
  readonly initials = input<string>('');
  readonly size = input<AvatarSize>('lg');
  readonly tone = input<AvatarTone>('primary');
}
