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
  styles: `
    .avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      border-radius: 50%;
      font-weight: 600;
      line-height: 1;
    }

    .avatar--sm {
      width: 32px;
      height: 32px;
      font-size: 0.75rem;
    }

    .avatar--lg {
      width: 40px;
      height: 40px;
      font-size: 0.875rem;
    }

    .avatar--primary {
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
    }

    .avatar--accent {
      background: var(--mat-sys-secondary-container);
      color: var(--mat-sys-on-secondary-container);
    }
  `,
})
export class Avatar {
  readonly initials = input<string>('');
  readonly size = input<AvatarSize>('lg');
  readonly tone = input<AvatarTone>('primary');
}
