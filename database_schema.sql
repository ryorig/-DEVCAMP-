-- ヘルプ投稿テーブルを作成
CREATE TABLE moya_posts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    content TEXT NOT NULL,
    username VARCHAR(255) NOT NULL,
    empathy_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックスを作成
CREATE INDEX idx_moya_posts_created_at ON moya_posts(created_at DESC);
CREATE INDEX idx_moya_posts_username ON moya_posts(username);
CREATE INDEX idx_moya_posts_empathy ON moya_posts(empathy_count);

-- 更新日時を自動更新するトリガー関数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- トリガーを作成
CREATE TRIGGER update_moya_posts_updated_at 
    BEFORE UPDATE ON moya_posts 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- セキュリティ有効化
ALTER TABLE moya_posts ENABLE ROW LEVEL SECURITY;

-- すべてのユーザーが読み取り可能
CREATE POLICY "Enable read access for all users" ON moya_posts
    FOR SELECT USING (true);

-- すべてのユーザーが投稿可能
CREATE POLICY "Enable insert for all users" ON moya_posts
    FOR INSERT WITH CHECK (true);

-- 投稿者は自分の投稿を更新・削除可能
CREATE POLICY "Enable update for own posts" ON moya_posts
    FOR UPDATE USING (username = current_setting('request.jwt.claims', true)::json->>'username');

CREATE POLICY "Enable delete for own posts" ON moya_posts
    FOR DELETE USING (username = current_setting('request.jwt.claims', true)::json->>'username');

-- コメントテーブルを作成
CREATE TABLE IF NOT EXISTS moya_comments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    post_id UUID NOT NULL REFERENCES moya_posts(id) ON DELETE CASCADE,
    username VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- コメント用インデックス
CREATE INDEX IF NOT EXISTS idx_moya_comments_post_id ON moya_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_moya_comments_created_at ON moya_comments(created_at DESC);

-- コメント用トリガー
CREATE OR REPLACE FUNCTION update_moya_comments_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_moya_comments_updated_at
    BEFORE UPDATE ON moya_comments
    FOR EACH ROW
    EXECUTE FUNCTION update_moya_comments_updated_at_column();

-- RLS を有効化
ALTER TABLE moya_comments ENABLE ROW LEVEL SECURITY;

-- 読み取りは全員可能
CREATE POLICY IF NOT EXISTS "Enable read access for all users (comments)" ON moya_comments
    FOR SELECT USING (true);

-- 挿入は全員可能（必要に応じて制限）
CREATE POLICY IF NOT EXISTS "Enable insert for all users (comments)" ON moya_comments
    FOR INSERT WITH CHECK (true);

-- 自分のコメントのみ更新・削除可能（username クレームを使用する想定）
CREATE POLICY IF NOT EXISTS "Enable update own comments" ON moya_comments
    FOR UPDATE USING (username = current_setting('request.jwt.claims', true)::json->>'username');

CREATE POLICY IF NOT EXISTS "Enable delete own comments" ON moya_comments
    FOR DELETE USING (username = current_setting('request.jwt.claims', true)::json->>'username');

-- プロフィールテーブルを作成
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    nickname VARCHAR(255),
    profile_image_url TEXT,
    kosen_name VARCHAR(255),
    skills TEXT[], -- スキルを配列で保存
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- プロフィール用インデックス
CREATE INDEX IF NOT EXISTS idx_user_profiles_username ON user_profiles(username);
CREATE INDEX IF NOT EXISTS idx_user_profiles_kosen_name ON user_profiles(kosen_name);
CREATE INDEX IF NOT EXISTS idx_user_profiles_skills ON user_profiles USING GIN(skills);

-- プロフィール用トリガー
CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- プロフィール用RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- 読み取りは全員可能
CREATE POLICY IF NOT EXISTS "Enable read access for all users (profiles)" ON user_profiles
    FOR SELECT USING (true);

-- 自分のプロフィールのみ更新可能
CREATE POLICY IF NOT EXISTS "Enable update own profile" ON user_profiles
    FOR UPDATE USING (username = current_setting('request.jwt.claims', true)::json->>'username');

-- プロフィール作成は全員可能
CREATE POLICY IF NOT EXISTS "Enable insert for all users (profiles)" ON user_profiles
    FOR INSERT WITH CHECK (true);

-- 地域プロジェクトテーブルを作成
CREATE TABLE IF NOT EXISTS regional_projects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL, -- 地域活性化、技術課題、ボラティア、イベント運営など
    address TEXT NOT NULL, -- 住所
    latitude DECIMAL(10, 8), -- 住所から自動取得（オプション）
    longitude DECIMAL(11, 8), -- 住所から自動取得（オプション）
    contact_info TEXT,
    required_skills TEXT[], -- 必要なスキルを配列で保存
    created_by VARCHAR(255) NOT NULL,
    like_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- プロジェクト用インデックス
CREATE INDEX IF NOT EXISTS idx_regional_projects_category ON regional_projects(category);
CREATE INDEX IF NOT EXISTS idx_regional_projects_location ON regional_projects(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_regional_projects_created_at ON regional_projects(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_regional_projects_like_count ON regional_projects(like_count DESC);
CREATE INDEX IF NOT EXISTS idx_regional_projects_required_skills ON regional_projects USING GIN(required_skills);

-- プロジェクト用トリガー
CREATE TRIGGER update_regional_projects_updated_at
    BEFORE UPDATE ON regional_projects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- プロジェクト用RLS
ALTER TABLE regional_projects ENABLE ROW LEVEL SECURITY;

-- 読み取りは全員可能
CREATE POLICY IF NOT EXISTS "Enable read access for all users (projects)" ON regional_projects
    FOR SELECT USING (true);

-- 作成者は全員可能
CREATE POLICY IF NOT EXISTS "Enable insert for all users (projects)" ON regional_projects
    FOR INSERT WITH CHECK (true);

-- 自分のプロジェクトのみ更新・削除可能
CREATE POLICY IF NOT EXISTS "Enable update own projects" ON regional_projects
    FOR UPDATE USING (created_by = current_setting('request.jwt.claims', true)::json->>'username');

CREATE POLICY IF NOT EXISTS "Enable delete own projects" ON regional_projects
    FOR DELETE USING (created_by = current_setting('request.jwt.claims', true)::json->>'username');

-- プロジェクトいいねテーブルを作成
CREATE TABLE IF NOT EXISTS project_likes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    project_id UUID NOT NULL REFERENCES regional_projects(id) ON DELETE CASCADE,
    username VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(project_id, username) -- 1ユーザー1プロジェクトにつき1いいね
);

-- いいね用インデックス
CREATE INDEX IF NOT EXISTS idx_project_likes_project_id ON project_likes(project_id);
CREATE INDEX IF NOT EXISTS idx_project_likes_username ON project_likes(username);

-- いいね用RLS
ALTER TABLE project_likes ENABLE ROW LEVEL SECURITY;

-- 読み取りは全員可能
CREATE POLICY IF NOT EXISTS "Enable read access for all users (likes)" ON project_likes
    FOR SELECT USING (true);

-- いいねの追加・削除は全員可能
CREATE POLICY IF NOT EXISTS "Enable insert for all users (likes)" ON project_likes
    FOR INSERT WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Enable delete own likes" ON project_likes
    FOR DELETE USING (username = current_setting('request.jwt.claims', true)::json->>'username');