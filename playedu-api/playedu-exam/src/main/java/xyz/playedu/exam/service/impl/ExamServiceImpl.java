package xyz.playedu.exam.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.exam.domain.Exam;
import xyz.playedu.exam.domain.ExamDepartmentUser;
import xyz.playedu.exam.mapper.ExamMapper;
import xyz.playedu.exam.service.ExamDepartmentUserService;
import xyz.playedu.exam.service.ExamService;

import java.util.ArrayList;
import java.util.List;

@Service
public class ExamServiceImpl extends com.baomidou.mybatisplus.extension.service.impl.ServiceImpl<ExamMapper, Exam>
        implements ExamService {

    @Autowired
    private ExamDepartmentUserService examDepartmentUserService;

    @Override
    public List<Exam> paginate(Integer page, Integer size, String title, Integer categoryId, String type) {
        return lambdaQuery()
                .like(title != null && !title.isEmpty(), Exam::getTitle, title)
                .eq(categoryId != null, Exam::getCategoryId, categoryId)
                .eq(type != null && !type.isEmpty(), Exam::getType, type)
                .orderByDesc(Exam::getId)
                .page(new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, size))
                .getRecords();
    }

    @Override
    public Long total(String title, Integer categoryId, String type) {
        return lambdaQuery()
                .like(title != null && !title.isEmpty(), Exam::getTitle, title)
                .eq(categoryId != null, Exam::getCategoryId, categoryId)
                .eq(type != null && !type.isEmpty(), Exam::getType, type)
                .count();
    }

    @Override
    public Exam findOrFail(Integer id) throws NotFoundException {
        Exam exam = getById(id);
        if (exam == null) throw new NotFoundException("试卷不存在");
        return exam;
    }

    @Override
    public Exam create(String title, Integer categoryId, String type, Integer questionCount,
                       Integer randomCount, Integer passScore, Integer duration, Integer maxAttempts,
                       Integer scoreMode, Integer retakeEnabled, Integer retakeCount, Integer autoRetake,
                       Integer[] depIds, Integer[] userIds, Integer adminId) {
        Exam exam = new Exam();
        exam.setTitle(title);
        exam.setCategoryId(categoryId);
        exam.setType(type);
        exam.setQuestionCount(questionCount != null ? questionCount : 0);
        exam.setRandomCount(randomCount != null ? randomCount : 0);
        exam.setPassScore(passScore != null ? passScore : 60);
        exam.setDuration(duration != null ? duration : 120);
        exam.setMaxAttempts(maxAttempts != null ? maxAttempts : 1);
        exam.setScoreMode(scoreMode != null ? scoreMode : 0);
        exam.setRetakeEnabled(retakeEnabled != null ? retakeEnabled : 1);
        exam.setRetakeCount(retakeCount != null ? retakeCount : 3);
        exam.setAutoRetake(autoRetake != null ? autoRetake : 0);
        exam.setStatus(0);
        exam.setAdminId(adminId);
        save(exam);
        relateDepartments(exam, depIds);
        relateUsers(exam, userIds);
        return exam;
    }

    @Override
    public void update(Exam exam, String title, Integer categoryId, String type, Integer questionCount,
                       Integer randomCount, Integer passScore, Integer duration, Integer maxAttempts,
                       Integer scoreMode, Integer retakeEnabled, Integer retakeCount, Integer autoRetake,
                       Integer[] depIds, Integer[] userIds) {
        exam.setTitle(title);
        exam.setCategoryId(categoryId);
        exam.setType(type);
        exam.setQuestionCount(questionCount);
        exam.setRandomCount(randomCount);
        exam.setPassScore(passScore);
        exam.setDuration(duration);
        exam.setMaxAttempts(maxAttempts);
        exam.setScoreMode(scoreMode);
        exam.setRetakeEnabled(retakeEnabled);
        exam.setRetakeCount(retakeCount);
        exam.setAutoRetake(autoRetake);
        updateById(exam);
        resetRelateDepartments(exam, depIds, userIds);
    }

    @Override
    public void relateDepartments(Exam exam, Integer[] depIds) {
        if (depIds == null || depIds.length == 0) {
            return;
        }
        List<ExamDepartmentUser> list = new ArrayList<>();
        for (int i = 0; i < depIds.length; i++) {
            Integer tmpDepId = depIds[i];
            ExamDepartmentUser item = new ExamDepartmentUser();
            item.setExamId(exam.getId());
            item.setRangeId(tmpDepId);
            item.setType(0);
            list.add(item);
        }
        examDepartmentUserService.saveBatch(list);
    }

    @Override
    public void relateUsers(Exam exam, Integer[] userIds) {
        if (userIds == null || userIds.length == 0) {
            return;
        }
        List<ExamDepartmentUser> list = new ArrayList<>();
        for (int i = 0; i < userIds.length; i++) {
            Integer tmpUserId = userIds[i];
            ExamDepartmentUser item = new ExamDepartmentUser();
            item.setExamId(exam.getId());
            item.setRangeId(tmpUserId);
            item.setType(1);
            list.add(item);
        }
        examDepartmentUserService.saveBatch(list);
    }

    @Override
    public void resetRelateDepartments(Exam exam, Integer[] depIds, Integer[] userIds) {
        examDepartmentUserService.removeByExamId(exam.getId());
        relateDepartments(exam, depIds);
        relateUsers(exam, userIds);
    }

    @Override
    public List<Integer> getDepIdsByExamId(Integer examId) {
        return examDepartmentUserService.getDepIdsByExamId(examId);
    }

    @Override
    public List<Integer> getUserIdsByExamId(Integer examId) {
        return examDepartmentUserService.getUserIdsByExamId(examId);
    }

    @Override
    public List<Exam> listPublishedByDepIds(List<Integer> depIds, Integer userId) {
        List<Integer> examIdsFromDept = (depIds != null && !depIds.isEmpty())
                ? examDepartmentUserService.getExamIdsByDepIds(depIds)
                : new ArrayList<>();
        List<Integer> examIdsFromUser = (userId != null)
                ? examDepartmentUserService.getExamIdsByUserId(userId)
                : new ArrayList<>();
        List<Integer> allAssignedExamIds = examDepartmentUserService.list().stream()
                .map(ExamDepartmentUser::getExamId)
                .distinct()
                .toList();
        if (allAssignedExamIds.isEmpty()) {
            return lambdaQuery().eq(Exam::getStatus, 1).orderByDesc(Exam::getId).list();
        }
        List<Integer> combined = new ArrayList<>();
        combined.addAll(examIdsFromDept);
        combined.addAll(examIdsFromUser);
        List<Integer> combinedAccessIds = combined.stream().distinct().toList();
        return lambdaQuery()
                .eq(Exam::getStatus, 1)
                .and(w -> {
                    if (!combinedAccessIds.isEmpty()) {
                        w.in(Exam::getId, combinedAccessIds);
                    }
                    w.or().notIn(Exam::getId, allAssignedExamIds);
                })
                .orderByDesc(Exam::getId)
                .list();
    }
}
