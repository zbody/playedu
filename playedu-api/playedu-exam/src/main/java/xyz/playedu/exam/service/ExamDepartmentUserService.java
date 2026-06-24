package xyz.playedu.exam.service;

import com.baomidou.mybatisplus.extension.service.IService;
import xyz.playedu.exam.domain.ExamDepartmentUser;

import java.util.List;

public interface ExamDepartmentUserService extends IService<ExamDepartmentUser> {
    List<Integer> getExamIdsByDepIds(List<Integer> depIds);
    List<Integer> getExamIdsByUserId(Integer userId);
    List<Integer> getDepIdsByExamId(Integer examId);
    List<Integer> getUserIdsByExamId(Integer examId);
    void removeByExamId(Integer examId);
}
