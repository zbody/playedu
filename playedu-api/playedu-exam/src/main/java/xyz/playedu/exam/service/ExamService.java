package xyz.playedu.exam.service;

import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.exam.domain.Exam;

import java.util.List;

public interface ExamService extends com.baomidou.mybatisplus.extension.service.IService<Exam> {
    List<Exam> paginate(Integer page, Integer size, String title, Integer categoryId, String type);
    Long total(String title, Integer categoryId, String type);
    Exam findOrFail(Integer id) throws NotFoundException;
    Exam create(String title, Integer categoryId, String type, Integer questionCount,
                Integer randomCount, Integer passScore, Integer duration, Integer maxAttempts,
                Integer scoreMode, Integer retakeEnabled, Integer retakeCount, Integer autoRetake,
                Integer[] depIds, Integer[] userIds, Integer adminId);
    void update(Exam exam, String title, Integer categoryId, String type, Integer questionCount,
                Integer randomCount, Integer passScore, Integer duration, Integer maxAttempts,
                Integer scoreMode, Integer retakeEnabled, Integer retakeCount, Integer autoRetake,
                Integer[] depIds, Integer[] userIds);
    void relateDepartments(Exam exam, Integer[] depIds);
    void relateUsers(Exam exam, Integer[] userIds);
    void resetRelateDepartments(Exam exam, Integer[] depIds, Integer[] userIds);
    List<Integer> getDepIdsByExamId(Integer examId);
    List<Integer> getUserIdsByExamId(Integer examId);
    List<Exam> listPublishedByDepIds(List<Integer> depIds, Integer userId);
}
