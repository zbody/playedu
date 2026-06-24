package xyz.playedu.exam.service;

import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.exam.domain.ExamRetakeRecord;

import java.util.List;

public interface ExamRetakeRecordService extends com.baomidou.mybatisplus.extension.service.IService<ExamRetakeRecord> {
    List<ExamRetakeRecord> listByExamId(Integer examId, Integer page, Integer size);
    Long totalByExamId(Integer examId);
    ExamRetakeRecord findOrFail(Integer id) throws NotFoundException;
    ExamRetakeRecord create(Integer userId, Integer examId, Integer sourceRecordId, String reason);
    void updateStatus(Integer id, Integer status) throws NotFoundException;
    void markCompletedByUserAndExam(Integer userId, Integer examId);
}
