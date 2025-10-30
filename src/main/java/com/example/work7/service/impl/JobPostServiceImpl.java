package com.example.work7.service.impl;

import com.example.work7.model.JobPost;
import com.example.work7.repository.JobPostRepository;
import com.example.work7.service.JobPostService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 岗位信息服务实现类
 */
@Service
public class JobPostServiceImpl implements JobPostService {

    private final JobPostRepository jobPostRepository;

    @Autowired
    public JobPostServiceImpl(JobPostRepository jobPostRepository) {
        this.jobPostRepository = jobPostRepository;
    }

    @Override
    public List<JobPost> getAllJobPosts() {
        return jobPostRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    public Optional<JobPost> getJobPostById(Long id) {
        return jobPostRepository.findById(id);
    }

    @Override
    public JobPost createJobPost(JobPost jobPost) {
        // 设置默认状态为未投递
        if (jobPost.getApplicationStatus() == null) {
            jobPost.setApplicationStatus(JobPost.ApplicationStatus.未投递);
        }
        return jobPostRepository.save(jobPost);
    }

    @Override
    public JobPost updateJobPost(Long id, JobPost jobPostDetails) {
        Optional<JobPost> existingJobPostOpt = jobPostRepository.findById(id);
        
        if (existingJobPostOpt.isPresent()) {
            JobPost existingJobPost = existingJobPostOpt.get();
            
            // 更新字段
            existingJobPost.setCompanyName(jobPostDetails.getCompanyName());
            existingJobPost.setJobTitle(jobPostDetails.getJobTitle());
            existingJobPost.setSalaryRange(jobPostDetails.getSalaryRange());
            existingJobPost.setJobRequirements(jobPostDetails.getJobRequirements());
            existingJobPost.setLocation(jobPostDetails.getLocation());
            existingJobPost.setApplicationStatus(jobPostDetails.getApplicationStatus());
            existingJobPost.setDescription(jobPostDetails.getDescription());
            existingJobPost.setNotes(jobPostDetails.getNotes());
            
            return jobPostRepository.save(existingJobPost);
        } else {
            throw new IllegalArgumentException("Job post not found with id: " + id);
        }
    }

    @Override
    public void deleteJobPost(Long id) {
        if (jobPostRepository.existsById(id)) {
            jobPostRepository.deleteById(id);
        } else {
            throw new IllegalArgumentException("Job post not found with id: " + id);
        }
    }

    @Override
    public List<JobPost> searchByCompanyName(String companyName) {
        return jobPostRepository.findByCompanyNameContaining(companyName);
    }

    @Override
    public List<JobPost> filterByStatus(JobPost.ApplicationStatus status) {
        return jobPostRepository.findByApplicationStatus(status);
    }

    @Override
    public List<JobPost> searchByLocation(String location) {
        return jobPostRepository.findByLocationContaining(location);
    }

    @Override
    public List<JobPost> searchByJobTitle(String jobTitle) {
        return jobPostRepository.findByJobTitleContaining(jobTitle);
    }

    @Override
    public List<JobPost> advancedSearch(String companyName, String jobTitle, String location, 
                                     JobPost.ApplicationStatus status, Integer minSalary, Integer maxSalary) {
        // 处理空值，将空字符串替换为null
        String companyParam = (companyName != null && !companyName.trim().isEmpty()) ? companyName : "";
        String jobTitleParam = (jobTitle != null && !jobTitle.trim().isEmpty()) ? jobTitle : "";
        String locationParam = (location != null && !location.trim().isEmpty()) ? location : "";
        
        // 获取符合其他条件的岗位列表
        List<JobPost> filteredJobs;
        if (status != null) {
            filteredJobs = jobPostRepository.findByCompanyNameContainingAndJobTitleContainingAndLocationContainingAndApplicationStatus(
                    companyParam, jobTitleParam, locationParam, status);
        } else {
            // 如果状态为null，先获取所有岗位，然后在内存中进行其他条件过滤
            filteredJobs = new ArrayList<>();
            for (JobPost job : jobPostRepository.findAllByOrderByCreatedAtDesc()) {
                if ((companyParam.isEmpty() || job.getCompanyName().contains(companyParam)) &&
                    (jobTitleParam.isEmpty() || job.getJobTitle().contains(jobTitleParam)) &&
                    (locationParam.isEmpty() || job.getLocation().contains(locationParam))) {
                    filteredJobs.add(job);
                }
            }
        }
        
        // 如果没有薪资范围过滤条件，直接返回结果
        if (minSalary == null && maxSalary == null) {
            return filteredJobs;
        }
        
        // 进行薪资范围过滤
        List<JobPost> result = new ArrayList<>();
        for (JobPost job : filteredJobs) {
            if (job.getSalaryRange() != null && !job.getSalaryRange().trim().isEmpty()) {
                if (isSalaryInRange(job.getSalaryRange(), minSalary, maxSalary)) {
                    result.add(job);
                }
            }
        }
        
        return result;
    }
    
    /**
     * 检查岗位薪资是否在指定范围内
     */
    private boolean isSalaryInRange(String salaryRange, Integer minSalary, Integer maxSalary) {
        try {
            // 提取薪资数值的正则表达式
            Pattern pattern = Pattern.compile("(\\d+)k");
            Matcher matcher = pattern.matcher(salaryRange);
            
            // 存储提取的薪资值
            List<Integer> salaries = new ArrayList<>();
            while (matcher.find()) {
                salaries.add(Integer.parseInt(matcher.group(1)));
            }
            
            // 根据提取的薪资值进行范围判断
            if (!salaries.isEmpty()) {
                // 取最低薪资和最高薪资
                int minJobSalary = salaries.get(0);
                int maxJobSalary = salaries.get(salaries.size() - 1);
                
                // 检查是否在范围内（包含边界值）
                boolean minCheck = (minSalary == null) || (minJobSalary >= minSalary);
                boolean maxCheck = (maxSalary == null) || (maxJobSalary <= maxSalary);
                
                return minCheck && maxCheck;
            }
        } catch (Exception e) {
            // 如果解析失败，返回false
            return false;
        }
        
        return false;
    }
}