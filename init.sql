-- 建立資料庫（如果不存在）
CREATE DATABASE IF NOT EXISTS chatdb 
  DEFAULT CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE chatdb;

-- 聊天紀錄表
DROP TABLE IF EXISTS chat_history;

CREATE TABLE chat_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,                   -- 使用者 ID（UUID）
    role ENUM('user', 'assistant') NOT NULL,        -- 訊息角色
    content TEXT NOT NULL,                          -- 訊息內容
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  -- 建立時間
);

-- 測試資料
INSERT INTO chat_history (user_id, role, content)
VALUES 
  ('test-user-1', 'user', 'Hello! This is a test message.'),
  ('test-user-1', 'assistant', 'Hi! This is a test reply.');

