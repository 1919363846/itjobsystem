package com.example.work7.controller;

import com.example.work7.model.JobPost;
import com.example.work7.service.JobPostService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 岗位信息控制器
 */
@Controller
@RequestMapping("/jobs")
public class JobPostController {

    private final JobPostService jobPostService;

    @Autowired
    public JobPostController(JobPostService jobPostService) {
        this.jobPostService = jobPostService;
    }

    // 主页面 - 展示所有岗位
    @GetMapping
    public String getAllJobPosts(Model model) {
        List<JobPost> jobPosts = jobPostService.getAllJobPosts();
        model.addAttribute("jobPosts", jobPosts);
        
        // 添加求职状态统计信息
        Map<String, Long> statusStatistics = new HashMap<>();
        // 初始化所有状态的统计计数
        for (JobPost.ApplicationStatus status : JobPost.ApplicationStatus.values()) {
            statusStatistics.put(status.name(), 0L);
        }
        // 统计各状态的岗位数量
        for (JobPost post : jobPosts) {
            if (post.getApplicationStatus() != null) {
                String statusName = post.getApplicationStatus().name();
                statusStatistics.put(statusName, statusStatistics.get(statusName) + 1);
            }
        }
        // 添加总岗位数
        statusStatistics.put("total", (long) jobPosts.size());
        model.addAttribute("statusStatistics", statusStatistics);
        
        addCommonAttributes(model);
        return "job-list";
    }

    // 显示创建岗位表单
    @GetMapping("/new")
    public String showCreateForm(Model model) {
        addCommonAttributes(model);
        model.addAttribute("jobPost", new JobPost());
        return "job-form";
    }

    // 创建新岗位
    @PostMapping
    public String createJobPost(@ModelAttribute JobPost jobPost, RedirectAttributes redirectAttributes) {
        try {
            jobPostService.createJobPost(jobPost);
            redirectAttributes.addFlashAttribute("notificationMessage", "岗位添加成功！");
            redirectAttributes.addFlashAttribute("notificationType", "success");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("notificationMessage", "岗位添加失败：" + e.getMessage());
            redirectAttributes.addFlashAttribute("notificationType", "error");
        }
        return "redirect:/jobs";
    }

    // 显示岗位详情
    @GetMapping("/detail/{id}")
    public String showJobDetail(@PathVariable Long id, Model model) {
        addCommonAttributes(model);
        JobPost jobPost = jobPostService.getJobPostById(id)
                .orElse(null);
        model.addAttribute("jobPost", jobPost);
        return "job-detail"; // 返回详情视图
    }
    
    // 显示编辑岗位表单
    @GetMapping("/edit/{id}")
    public String showEditForm(@PathVariable Long id, Model model) {
        addCommonAttributes(model);
        JobPost jobPost = jobPostService.getJobPostById(id)
                .orElseThrow(() -> new IllegalArgumentException("Invalid job post id: " + id));
        model.addAttribute("jobPost", jobPost);
        return "job-form"; // 返回表单视图
    }

    // 更新岗位信息
    @PostMapping("/update/{id}")
    public String updateJobPost(@PathVariable Long id, @ModelAttribute JobPost jobPost, RedirectAttributes redirectAttributes) {
        try {
            jobPostService.updateJobPost(id, jobPost);
            redirectAttributes.addFlashAttribute("notificationMessage", "岗位更新成功！");
            redirectAttributes.addFlashAttribute("notificationType", "success");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("notificationMessage", "岗位更新失败：" + e.getMessage());
            redirectAttributes.addFlashAttribute("notificationType", "error");
        }
        return "redirect:/jobs";
    }

    // 删除岗位
    @GetMapping("/delete/{id}")
    public String deleteJobPost(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        try {
            jobPostService.deleteJobPost(id);
            redirectAttributes.addFlashAttribute("notificationMessage", "岗位删除成功！");
            redirectAttributes.addFlashAttribute("notificationType", "success");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("notificationMessage", "岗位删除失败：" + e.getMessage());
            redirectAttributes.addFlashAttribute("notificationType", "error");
        }
        return "redirect:/jobs";
    }

    // 高级搜索和筛选岗位（支持动态条件组合查询）
    @GetMapping("/search")
    public String searchJobPosts(NativeWebRequest request, Model model) {
        Map<String, String[]> parameterMap = request.getParameterMap();
        List<JobPost> jobPosts = jobPostService.getAllJobPosts();
        
        // 如果有筛选条件，则进行筛选
        if (!parameterMap.isEmpty()) {
            // 提取所有筛选条件
            List<FilterCondition> conditions = extractFilterConditions(parameterMap);
            
            // 应用筛选条件
            jobPosts = applyFilterConditions(jobPosts, conditions);
        }
        
        // 添加求职状态统计信息
        Map<String, Long> statusStatistics = new HashMap<>();
        // 初始化所有状态的统计计数
        for (JobPost.ApplicationStatus status : JobPost.ApplicationStatus.values()) {
            statusStatistics.put(status.name(), 0L);
        }
        // 统计筛选后各状态的岗位数量
        for (JobPost post : jobPosts) {
            if (post.getApplicationStatus() != null) {
                String statusName = post.getApplicationStatus().name();
                statusStatistics.put(statusName, statusStatistics.get(statusName) + 1);
            }
        }
        // 添加总岗位数
        statusStatistics.put("total", (long) jobPosts.size());
        model.addAttribute("statusStatistics", statusStatistics);
        
        addCommonAttributes(model);
        model.addAttribute("jobPosts", jobPosts);
        
        return "job-list";
    }
    
    /**
     * 提取筛选条件
     */
    private List<FilterCondition> extractFilterConditions(Map<String, String[]> parameterMap) {
        List<FilterCondition> conditions = new ArrayList<>();
        
        // 找出所有以field开头的参数，这些是筛选字段
        for (String paramName : parameterMap.keySet()) {
            if (paramName.startsWith("field")) {
                String index = paramName.substring(5); // 提取字段索引
                String field = parameterMap.get(paramName)[0];
                String operator = parameterMap.getOrDefault("operator" + index, new String[]{"contains"})[0];
                
                FilterCondition condition = new FilterCondition();
                condition.setField(field);
                condition.setOperator(operator);
                
                // 根据字段类型设置值
                if ("salaryRange".equals(field) && "range".equals(operator)) {
                    String minSalary = parameterMap.getOrDefault("rangeMin" + index, new String[]{""})[0];
                    String maxSalary = parameterMap.getOrDefault("rangeMax" + index, new String[]{""})[0];
                    condition.setMinValue(minSalary);
                    condition.setMaxValue(maxSalary);
                } else if ("applicationStatus".equals(field)) {
                    condition.setValue(parameterMap.getOrDefault("status" + index, new String[]{""})[0]);
                } else {
                    condition.setValue(parameterMap.getOrDefault("value" + index, new String[]{""})[0]);
                }
                
                // 只有当值不为空时才添加条件
                if (isConditionValid(condition)) {
                    conditions.add(condition);
                }
            }
        }
        
        return conditions;
    }
    
    /**
     * 验证条件是否有效
     */
    private boolean isConditionValid(FilterCondition condition) {
        if ("salaryRange".equals(condition.getField()) && "range".equals(condition.getOperator())) {
            // 薪资范围条件，只要最小值或最大值有一个不为空就有效
            return !StringUtils.isEmpty(condition.getMinValue()) || !StringUtils.isEmpty(condition.getMaxValue());
        } else {
            // 其他条件，值不为空就有效
            return !StringUtils.isEmpty(condition.getValue());
        }
    }
    
    /**
     * 应用筛选条件
     */
    private List<JobPost> applyFilterConditions(List<JobPost> allPosts, List<FilterCondition> conditions) {
        if (conditions.isEmpty()) {
            return allPosts;
        }
        
        List<JobPost> filteredPosts = new ArrayList<>();
        
        for (JobPost post : allPosts) {
            boolean matchAllConditions = true;
            
            for (FilterCondition condition : conditions) {
                if (!matchCondition(post, condition)) {
                    matchAllConditions = false;
                    break;
                }
            }
            
            if (matchAllConditions) {
                filteredPosts.add(post);
            }
        }
        
        return filteredPosts;
    }
    
    /**
     * 检查岗位是否匹配单个筛选条件
     */
    private boolean matchCondition(JobPost post, FilterCondition condition) {
        switch (condition.getField()) {
            case "companyName":
                return matchStringCondition(post.getCompanyName(), condition);
            case "jobTitle":
                return matchStringCondition(post.getJobTitle(), condition);
            case "location":
                return matchStringCondition(post.getLocation(), condition);
            case "salaryRange":
                return matchSalaryCondition(post.getSalaryRange(), condition);
            case "applicationStatus":
                return matchStatusCondition(post.getApplicationStatus(), condition);
            default:
                return true;
        }
    }
    
    /**
     * 匹配字符串条件
     */
    private boolean matchStringCondition(String value, FilterCondition condition) {
        if (value == null) {
            return false;
        }
        
        String conditionValue = condition.getValue().toLowerCase();
        String actualValue = value.toLowerCase();
        
        switch (condition.getOperator()) {
            case "contains":
                return actualValue.contains(conditionValue);
            case "equals":
                return actualValue.equals(conditionValue);
            default:
                return false;
        }
    }
    
    /**
     * 匹配薪资范围条件
     */
    private boolean matchSalaryCondition(String salaryRange, FilterCondition condition) {
        if (salaryRange == null) {
            return false;
        }
        
        // 从薪资范围字符串中提取最低和最高薪资
        Integer[] salaries = parseSalaryRange(salaryRange);
        if (salaries == null) {
            return false;
        }
        
        Integer minSalary = null;
        Integer maxSalary = null;
        
        try {
            if (!StringUtils.isEmpty(condition.getMinValue())) {
                minSalary = Integer.parseInt(condition.getMinValue());
            }
            if (!StringUtils.isEmpty(condition.getMaxValue())) {
                maxSalary = Integer.parseInt(condition.getMaxValue());
            }
        } catch (NumberFormatException e) {
            return false;
        }
        
        // 检查薪资是否在范围内
        if (minSalary != null && (salaries[0] == null || salaries[0] < minSalary)) {
            return false;
        }
        if (maxSalary != null && (salaries[1] == null || salaries[1] > maxSalary)) {
            return false;
        }
        
        return true;
    }
    
    /**
     * 解析薪资范围字符串
     */
    private Integer[] parseSalaryRange(String salaryRange) {
        try {
            // 移除"k/月"后缀
            salaryRange = salaryRange.replace("k/月", "").trim();
            
            if (salaryRange.contains("-")) {
                String[] parts = salaryRange.split("-");
                Integer min = Integer.parseInt(parts[0].trim());
                Integer max = Integer.parseInt(parts[1].trim());
                return new Integer[]{min, max};
            } else {
                // 如果是单一数值，假设为最低和最高薪资相同
                Integer salary = Integer.parseInt(salaryRange.trim());
                return new Integer[]{salary, salary};
            }
        } catch (Exception e) {
            return null;
        }
    }
    
    /**
     * 匹配申请状态条件
     */
    private boolean matchStatusCondition(JobPost.ApplicationStatus status, FilterCondition condition) {
        if (status == null || StringUtils.isEmpty(condition.getValue())) {
            return false;
        }
        
        return status.name().equals(condition.getValue());
    }
    
    /**
     * 筛选条件内部类
     */
    private static class FilterCondition {
        private String field;
        private String operator;
        private String value;
        private String minValue;
        private String maxValue;
        
        // getter和setter方法
        public String getField() { return field; }
        public void setField(String field) { this.field = field; }
        public String getOperator() { return operator; }
        public void setOperator(String operator) { this.operator = operator; }
        public String getValue() { return value; }
        public void setValue(String value) { this.value = value; }
        public String getMinValue() { return minValue; }
        public void setMinValue(String minValue) { this.minValue = minValue; }
        public String getMaxValue() { return maxValue; }
        public void setMaxValue(String maxValue) { this.maxValue = maxValue; }
    }
    
    // 添加通用属性到模型
    private void addCommonAttributes(Model model) {
        model.addAttribute("statuses", JobPost.ApplicationStatus.values());
        model.addAttribute("studentInfo", "班级：2305-1 学号：20234307 姓名：张勇恒");
        
        // 传递通知消息到视图
        if (model.containsAttribute("notificationMessage") && model.containsAttribute("notificationType")) {
            String message = (String) model.getAttribute("notificationMessage");
            String type = (String) model.getAttribute("notificationType");
            model.addAttribute("notificationMessage", message);
            model.addAttribute("notificationType", type);
        }
    }

    // 根路径重定向到岗位列表
    @GetMapping("/")
    public String redirectToJobs() {
        return "redirect:/jobs";
    }
}