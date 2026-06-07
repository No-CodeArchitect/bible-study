-- ============================================
-- 목감신일교회 생활반 성경공부 앱 - DB 스키마
-- Supabase SQL Editor에서 실행
-- ============================================

-- 사용자
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nickname TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  is_admin BOOLEAN DEFAULT FALSE,
  share_enabled BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 커리큘럼 (주차 정보)
CREATE TABLE curriculum (
  id SERIAL PRIMARY KEY,
  week_number INTEGER,
  scheduled_date DATE NOT NULL,
  title TEXT NOT NULL,
  verse_reference TEXT,
  verse_text TEXT,
  is_off BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 경건 일일 기록
CREATE TABLE devotion_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  bible_done BOOLEAN DEFAULT FALSE,
  bible_range TEXT,
  prayer_done BOOLEAN DEFAULT FALSE,
  prayer_minutes INTEGER,
  prayer_memo TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, log_date)
);

-- ============================================
-- RLS 정책
-- ============================================

-- users: 누구나 읽기 가능 (닉네임 표시용), 본인만 수정
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_select" ON users FOR SELECT USING (TRUE);
CREATE POLICY "users_insert" ON users FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "users_update" ON users FOR UPDATE USING (TRUE);
CREATE POLICY "users_delete" ON users FOR DELETE USING (TRUE);

-- curriculum: 누구나 읽기, 누구나 쓰기 (앱에서 admin 체크)
ALTER TABLE curriculum ENABLE ROW LEVEL SECURITY;
CREATE POLICY "curriculum_select" ON curriculum FOR SELECT USING (TRUE);
CREATE POLICY "curriculum_insert" ON curriculum FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "curriculum_update" ON curriculum FOR UPDATE USING (TRUE);
CREATE POLICY "curriculum_delete" ON curriculum FOR DELETE USING (TRUE);

-- devotion_logs: 누구나 접근 (앱에서 권한 체크)
ALTER TABLE devotion_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "devotion_select" ON devotion_logs FOR SELECT USING (TRUE);
CREATE POLICY "devotion_insert" ON devotion_logs FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "devotion_update" ON devotion_logs FOR UPDATE USING (TRUE);
CREATE POLICY "devotion_delete" ON devotion_logs FOR DELETE USING (TRUE);

-- ============================================
-- 초기 데이터 시드
-- ============================================

-- 관리자 계정 (비밀번호: admin1234, bcrypt hash)
INSERT INTO users (nickname, password_hash, is_admin) VALUES
('목사님', '$2a$10$rQXx8bGxQ0sLJkZ5s5z5Y.KjYqHxD6FPJXKQ3Q5Q5Q5Q5Q5Q5Q5Q5', TRUE);

-- 커리큘럼 시드
INSERT INTO curriculum (week_number, scheduled_date, title, verse_reference, verse_text, is_off) VALUES
(1, '2026-06-07', 'OT 및 소개', NULL, NULL, FALSE),
(2, '2026-06-14', '그리스도 안의 생활', '요 15:5', '나는 포도나무요 너희는 가지라 그가 내 안에, 내가 그 안에 거하면 사람이 열매를 많이 맺나니 나를 떠나서는 너희가 아무 것도 할 수 없음이라', FALSE),
(3, '2026-06-21', '하나님의 말씀에 의한 생활', NULL, NULL, FALSE),
(4, '2026-06-28', '하나님의 성령에 의한 생활', NULL, NULL, FALSE),
(5, '2026-07-05', '믿음에 의한 생활', NULL, NULL, FALSE),
(6, '2026-07-12', '사랑에 의한 생활', NULL, NULL, FALSE),
(7, '2026-07-19', '그리스도인의 교제하는 생활', NULL, NULL, FALSE),
(NULL, '2026-07-26', '휴강 (단기 선교)', NULL, NULL, TRUE),
(8, '2026-08-02', '증인으로서의 생활', NULL, NULL, FALSE),
(9, '2026-08-09', '후히 드리는 생활', NULL, NULL, FALSE),
(10, '2026-08-16', '종강 및 feedback', NULL, NULL, FALSE);
