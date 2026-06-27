-- ============================================
-- 乌东文旅 - 住·住宿预订模块 数据库建表脚本
-- 第三组
-- ============================================

CREATE DATABASE IF NOT EXISTS wudong_group3 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wudong_group3;

-- ============================================
-- 1. 民宿表
-- ============================================
CREATE TABLE IF NOT EXISTS `bnb` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL COMMENT '民宿名称',
  `merchant_id` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '所属商家ID',
  `address` VARCHAR(255) NOT NULL DEFAULT '' COMMENT '详细地址',
  `coordinate` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '坐标(lat,lng)',
  `style_tags` JSON COMMENT '风格标签 JSON数组 ["苗族木屋","吊脚楼","田园"]',
  `facility_tags` JSON COMMENT '设施标签 JSON数组 ["WiFi","空调","独立卫浴"]',
  `cover_image` VARCHAR(500) NOT NULL DEFAULT '' COMMENT '封面主图URL',
  `images` JSON COMMENT '图片列表 JSON数组',
  `description` TEXT COMMENT '民宿介绍',
  `rating` DECIMAL(2,1) NOT NULL DEFAULT 5.0 COMMENT '综合评分',
  `review_count` INT NOT NULL DEFAULT 0 COMMENT '评价数量',
  `min_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '最低房价',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态 1=上架 0=下架',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '软删除 1=已删除',
  PRIMARY KEY (`id`),
  INDEX `idx_merchant` (`merchant_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_rating` (`rating`),
  INDEX `idx_price` (`min_price`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='民宿表';

-- ============================================
-- 2. 房型表
-- ============================================
CREATE TABLE IF NOT EXISTS `room_type` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `bnb_id` INT UNSIGNED NOT NULL COMMENT '所属民宿ID',
  `name` VARCHAR(100) NOT NULL COMMENT '房型名称 如"苗族木屋大床房"',
  `bed_type` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '床型 大床/双床/家庭床',
  `area` INT NOT NULL DEFAULT 0 COMMENT '面积(㎡)',
  `capacity` INT NOT NULL DEFAULT 2 COMMENT '容纳人数',
  `facilities` JSON COMMENT '设施列表 JSON',
  `base_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '基础房价',
  `base_stock` INT NOT NULL DEFAULT 1 COMMENT '基础库存(间数)',
  `images` JSON COMMENT '房型图片 JSON数组',
  `description` VARCHAR(500) DEFAULT '' COMMENT '房型描述',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '软删除',
  PRIMARY KEY (`id`),
  INDEX `idx_bnb` (`bnb_id`),
  INDEX `idx_price` (`base_price`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房型表';

-- ============================================
-- 3. 房态日历表
-- ============================================
CREATE TABLE IF NOT EXISTS `room_calendar` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `room_type_id` INT UNSIGNED NOT NULL COMMENT '房型ID',
  `date` DATE NOT NULL COMMENT '日期',
  `available_stock` INT NOT NULL DEFAULT 1 COMMENT '当日可用库存',
  `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '当日价格(动态定价，0=使用基础房价)',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态 1=可订 2=已满 3=不可订(商家设置)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_room_date` (`room_type_id`, `date`),
  INDEX `idx_date` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='房态日历表';

-- ============================================
-- 4. 入住须知表
-- ============================================
CREATE TABLE IF NOT EXISTS `checkin_info` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `bnb_id` INT UNSIGNED NOT NULL COMMENT '民宿ID',
  `checkin_time` VARCHAR(20) NOT NULL DEFAULT '14:00' COMMENT '入住时间',
  `checkout_time` VARCHAR(20) NOT NULL DEFAULT '12:00' COMMENT '离店时间',
  `pet_policy` VARCHAR(100) NOT NULL DEFAULT '不可携带宠物' COMMENT '宠物政策',
  `has_breakfast` TINYINT NOT NULL DEFAULT 0 COMMENT '是否含早 1=含早 0=不含',
  `deposit` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '押金金额',
  `cancel_policy` TEXT COMMENT '退订政策说明',
  `other_rules` TEXT COMMENT '其他须知',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_bnb` (`bnb_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='入住须知表';

-- ============================================
-- 5. 住宿订单表
-- ============================================
CREATE TABLE IF NOT EXISTS `booking_order` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_no` VARCHAR(32) NOT NULL COMMENT '订单编号',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `bnb_id` INT UNSIGNED NOT NULL COMMENT '民宿ID',
  `room_type_id` INT UNSIGNED NOT NULL COMMENT '房型ID',
  `checkin_date` DATE NOT NULL COMMENT '入住日期',
  `checkout_date` DATE NOT NULL COMMENT '离店日期',
  `nights` INT NOT NULL DEFAULT 1 COMMENT '入住晚数',
  `guest_name` VARCHAR(50) NOT NULL COMMENT '入住人姓名',
  `guest_phone` VARCHAR(20) NOT NULL COMMENT '入住人电话',
  `guest_count` INT NOT NULL DEFAULT 1 COMMENT '入住人数',
  `room_count` INT NOT NULL DEFAULT 1 COMMENT '预订间数',
  `price_per_night` DECIMAL(10,2) NOT NULL COMMENT '每晚价格',
  `total_price` DECIMAL(10,2) NOT NULL COMMENT '总价',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '订单状态: pending=待支付 paid=已支付 confirmed=已确认 checked_in=已入住 completed=已完成 cancelled=已取消 refunding=退款中 refunded=已退款 rejected=已拒绝',
  `checkin_code` VARCHAR(36) DEFAULT NULL COMMENT '入住码(UUID)',
  `remark` VARCHAR(500) DEFAULT '' COMMENT '备注',
  `cancel_reason` VARCHAR(500) DEFAULT '' COMMENT '取消原因',
  `paid_at` DATETIME DEFAULT NULL COMMENT '支付时间',
  `confirmed_at` DATETIME DEFAULT NULL COMMENT '确认时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` TINYINT NOT NULL DEFAULT 0 COMMENT '软删除',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_order_no` (`order_no`),
  INDEX `idx_user` (`user_id`),
  INDEX `idx_bnb` (`bnb_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_date` (`checkin_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='住宿订单表';

-- ============================================
-- 6. 评价表
-- ============================================
CREATE TABLE IF NOT EXISTS `review` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL COMMENT '订单ID',
  `bnb_id` INT UNSIGNED NOT NULL COMMENT '民宿ID',
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `rating` TINYINT NOT NULL COMMENT '评分 1-5',
  `content` TEXT COMMENT '评价内容',
  `images` JSON COMMENT '评价图片 JSON数组',
  `reply` VARCHAR(500) DEFAULT '' COMMENT '商家回复',
  `replied_at` DATETIME DEFAULT NULL COMMENT '回复时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_bnb` (`bnb_id`),
  INDEX `idx_user` (`user_id`),
  INDEX `idx_order` (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评价表';

-- ============================================
-- 7. 收藏表
-- ============================================
CREATE TABLE IF NOT EXISTS `favorite` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `bnb_id` INT UNSIGNED NOT NULL COMMENT '民宿ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_user_bnb` (`user_id`, `bnb_id`),
  INDEX `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏表';

-- ============================================
-- 8. 管理员表
-- ============================================
CREATE TABLE IF NOT EXISTS `admin` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL COMMENT '用户名',
  `password` VARCHAR(255) NOT NULL COMMENT '密码(bcrypt)',
  `name` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '姓名',
  `role` VARCHAR(20) NOT NULL DEFAULT 'admin' COMMENT '角色',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态 1=正常 0=禁用',
  `last_login_at` DATETIME DEFAULT NULL COMMENT '最后登录时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理员表';

-- ============================================
-- 初始数据
-- ============================================
INSERT INTO `admin` (`username`, `password`, `name`, `role`) VALUES
('admin', '$2a$12$Nl5VGUD2R0sRkY0l4jT7DeUcWKJ.7qXNMydwWiT6xSJKo4Wdzcx0u', '管理员', 'super');
-- 默认密码: admin123 (bcrypt加密)
