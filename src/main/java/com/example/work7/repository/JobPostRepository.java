package com.example.work7.repository;

import com.example.work7.model.JobPost;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 岗位信息数据访问接口
 */
@Repository
public interface JobPostRepository extends JpaRepository<JobPost, Long> {

    // 根据企业名称查找岗位
    List<JobPost> findByCompanyNameContaining(String companyName);

    // 根据投递状态查找岗位
    List<JobPost> findByApplicationStatus(JobPost.ApplicationStatus status);

    // 根据工作地点查找岗位
    List<JobPost> findByLocationContaining(String location);

    // 根据岗位名称查找岗位
    List<JobPost> findByJobTitleContaining(String jobTitle);

    // 按创建时间降序排列获取所有岗位
    List<JobPost> findAllByOrderByCreatedAtDesc();

    // 多条件组合查询岗位（用于高级筛选）
    List<JobPost> findByCompanyNameContainingAndJobTitleContainingAndLocationContainingAndApplicationStatus(
            String companyName, String jobTitle, String location, JobPost.ApplicationStatus status);
}