-- Исправление проблемы с timezone в MySQL
-- Выполните этот скрипт в MySQL для исправления ошибки "Table 'mysql.time_zone_name' doesn't exist"

-- 1. Создание таблицы time_zone_name если её нет
CREATE TABLE IF NOT EXISTS mysql.time_zone_name (
  Name char(64) NOT NULL,
  Time_zone_id int(10) unsigned NOT NULL,
  PRIMARY KEY (Name)
) ENGINE=MyISAM DEFAULT CHARSET=utf8 COMMENT='Time zone names';

-- 2. Создание таблицы time_zone если её нет
CREATE TABLE IF NOT EXISTS mysql.time_zone (
  Time_zone_id int(10) unsigned NOT NULL AUTO_INCREMENT,
  Use_leap_seconds enum('Y','N') NOT NULL DEFAULT 'N',
  PRIMARY KEY (Time_zone_id)
) ENGINE=MyISAM DEFAULT CHARSET=utf8 COMMENT='Time zones';

-- 3. Создание таблицы time_zone_transition если её нет
CREATE TABLE IF NOT EXISTS mysql.time_zone_transition (
  Time_zone_id int(10) unsigned NOT NULL,
  Transition_time bigint(20) NOT NULL,
  Transition_type_id int(10) unsigned NOT NULL,
  PRIMARY KEY (Time_zone_id,Transition_time)
) ENGINE=MyISAM DEFAULT CHARSET=utf8 COMMENT='Time zone transitions';

-- 4. Создание таблицы time_zone_transition_type если её нет
CREATE TABLE IF NOT EXISTS mysql.time_zone_transition_type (
  Time_zone_id int(10) unsigned NOT NULL,
  Transition_type_id int(10) unsigned NOT NULL,
  Offset int(11) NOT NULL DEFAULT 0,
  Is_DST tinyint(1) NOT NULL DEFAULT 0,
  Abbreviation char(8) NOT NULL DEFAULT '',
  PRIMARY KEY (Time_zone_id,Transition_type_id)
) ENGINE=MyISAM DEFAULT CHARSET=utf8 COMMENT='Time zone transition types';

-- 5. Вставка базовых данных для UTC timezone
INSERT IGNORE INTO mysql.time_zone_name (Name, Time_zone_id) VALUES ('UTC', 1);
INSERT IGNORE INTO mysql.time_zone (Time_zone_id, Use_leap_seconds) VALUES (1, 'N');
INSERT IGNORE INTO mysql.time_zone_transition_type (Time_zone_id, Transition_type_id, Offset, Is_DST, Abbreviation) VALUES (1, 0, 0, 0, 'UTC');

-- 6. Альтернативное решение - отключение timezone
SET GLOBAL time_zone = '+00:00';
SET time_zone = '+00:00';

-- 7. Проверка текущих настроек
SELECT @@global.time_zone, @@session.time_zone;

-- 8. Если таблицы не создаются, можно попробовать установить timezone вручную
-- SET GLOBAL time_zone = 'SYSTEM';
-- SET time_zone = 'SYSTEM';
