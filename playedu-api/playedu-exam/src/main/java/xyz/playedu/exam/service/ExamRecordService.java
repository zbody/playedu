package xyz.playedu.exam.service;

import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.exam.domain.ExamRecord;

import java.util.List;

public interface ExamRecordService extends com.baomidou.mybatisplus.extension.service.IService<ExamRecord> {
    List<ExamRecord> listByExamId(Integer examId, Integer page, Integer size);
    Long totalByExamId(Integer examId);
    ExamRecord findOrFail(Integer id) throws NotFoundException;
    ExamRecord create(Integer userId, Integer examId, Integer score, Integer isPassed,
                      Integer attempt, String answers);
    Integer countByUserAndExam(Integer userId, Integer examId);
    ExamRecord getLatestFinished(Integer userId, Integer examId);
}
