package com.example.work7.service;

import com.example.work7.model.JobPost;

import java.util.List;
import java.util.Optional;

/**
 * 岗位信息服务接口
 */
public interface JobPostService {

    // 获取所有岗位
    List<JobPost> getAllJobPosts();

    // 根据ID获取岗位
    Optional<JobPost> getJobPostById(Long id);

    // 创建新岗位
    JobPost createJobPost(JobPost jobPost);

    // 更新岗位信息
    JobPost updateJobPost(Long id, JobPost jobPostDetails);

    // 删除岗位
    void deleteJobPost(Long id);

    // 根据企业名称搜索岗位
    List<JobPost> searchByCompanyName(String companyName);

    // 根据投递状态筛选岗位
    List<JobPost> filterByStatus(JobPost.ApplicationStatus status);

    // 根据工作地点搜索岗位
    List<JobPost> searchByLocation(String location);

    // 根据岗位名称搜索岗位
    List<JobPost> searchByJobTitle(String jobTitle);

    // 高级组合查询（包含薪资范围）
    List<JobPost> advancedSearch(String companyName, String jobTitle, String location, 
                               JobPost.ApplicationStatus status, Integer minSalary, Integer maxSalary);
}