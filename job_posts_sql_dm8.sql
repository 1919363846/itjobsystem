-- 达梦数据库创建表SQL语句
-- IT求职助手系统 - 岗位信息表

-- 创建表
CREATE TABLE job_posts (
    id BIGINT IDENTITY(1, 1) NOT NULL,
    company_name VARCHAR(200) NOT NULL COMMENT '企业名称',
    job_title VARCHAR(200) NOT NULL COMMENT '岗位名称',
    salary_range VARCHAR(100) COMMENT '薪资范围',
    job_requirements TEXT COMMENT '岗位要求',
    location VARCHAR(200) COMMENT '工作地点',
    application_status VARCHAR(50) NOT NULL COMMENT '投递进度：未投递, 已投递, 审核中, 面试中, 已录用, 已拒绝',
    description TEXT COMMENT '详细说明',
    notes TEXT COMMENT '备注',
    created_at TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (id)
);

-- 添加索引
CREATE INDEX idx_company_name ON job_posts(company_name);
CREATE INDEX idx_job_title ON job_posts(job_title);
CREATE INDEX idx_location ON job_posts(location);
CREATE INDEX idx_application_status ON job_posts(application_status);
CREATE INDEX idx_created_at ON job_posts(created_at);

-- 插入示例数据
INSERT INTO job_posts (company_name, job_title, salary_range, job_requirements, location, application_status, description, notes, created_at, updated_at)
VALUES
('阿里巴巴', 'Java开发工程师', '25k-35k/月', '1. 3年以上Java开发经验\n2. 熟悉Spring Boot, Spring Cloud\n3. 熟悉MySQL, Redis\n4. 良好的编码习惯和团队协作能力', '杭州', '面试中', '负责电商平台核心业务开发，参与系统架构设计和优化。', '技术面已通过，等待HR面试。', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

('腾讯', '前端开发工程师', '20k-30k/月', '1. 熟练掌握HTML, CSS, JavaScript\n2. 熟悉React或Vue框架\n3. 了解前端工程化和性能优化\n4. 有大型Web应用开发经验优先', '深圳', '已投递', '负责微信相关产品的前端开发工作，优化用户体验。', '已投递简历，等待审核。', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

('字节跳动', '数据分析师', '20k-30k/月', '1. 统计学或计算机相关专业\n2. 熟练使用SQL, Python\n3. 了解数据可视化工具\n4. 有数据分析经验', '北京', '未投递', '负责短视频产品的数据分析，提供业务决策支持。', '对这个岗位很感兴趣，准备投递。', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- 查看表结构
SELECT * FROM DBA_TAB_COLUMNS WHERE TABLE_NAME = 'JOB_POSTS';

-- 查看插入的数据
SELECT * FROM job_posts;