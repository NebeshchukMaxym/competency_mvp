"""Local SQLite backups for administrator only; never exposed via HTTP."""
import hashlib
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = 'Створити перевірену локальну резервну копію SQLite-бази даних.'

    def handle(self, *args, **kwargs):
        config = settings.DATABASES['default']
        if config['ENGINE'] != 'django.db.backends.sqlite3' or config['NAME'] == ':memory:':
            raise CommandError('Підтримується лише файлова SQLite-база; PostgreSQL копіюйте pg_dump.')
        source = Path(config['NAME'])
        if not source.is_file():
            raise CommandError('Не знайдено SQLite-файл для копіювання.')
        folder = Path(settings.BASE_DIR) / '_local_backups'
        folder.mkdir(mode=0o700, parents=True, exist_ok=True)
        stamp = datetime.now(timezone.utc).strftime('%Y%m%d_%H%M%S')
        backup = folder / f'competency_{stamp}_{uuid4().hex[:8]}.sqlite3'
        try:
            with sqlite3.connect(source.resolve().as_uri() + "?mode=ro", uri=True) as src, sqlite3.connect(str(backup)) as dst:
                src.backup(dst)
            with sqlite3.connect(str(backup)) as check:
                if check.execute('PRAGMA integrity_check').fetchone()[0] != 'ok':
                    raise RuntimeError('SQLite integrity_check failed')
            digest = hashlib.sha256(backup.read_bytes()).hexdigest()
            (folder / (backup.name + '.sha256')).write_text(digest + '  ' + backup.name + '\n')
        except Exception as exc:
            backup.unlink(missing_ok=True)
            raise CommandError(f'Резервне копіювання не вдалося: {exc}') from exc
        self.stdout.write(self.style.SUCCESS(f'Копію створено: {backup.name}; SHA-256: {digest}'))
        self.stdout.write('Зберігайте каталог _local_backups приватно; не публікуйте його в Git чи ZIP.')
