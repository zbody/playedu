package xyz.playedu.exam.service.impl;

import org.springframework.stereotype.Service;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.exam.domain.ExamRecord;
import xyz.playedu.exam.mapper.ExamRecordMapper;
import xyz.playedu.exam.service.ExamRecordService;

import java.util.Date;
import java.util.List;

@Service
public class ExamRecordServiceImpl extends com.baomidou.mybatisplus.extension.service.impl.ServiceImpl<ExamRecordMapper, ExamRecord>
        implements ExamRecordService {

    @Override
    public List<ExamRecord> listByExamId(Integer examId, Integer page, Integer size) {
        return lambdaQuery()
                .eq(ExamRecord::getExamId, examId)
                .orderByDesc(ExamRecord::getId)
                .page(new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, size))
                .getRecords();
    }

    @Override
    public Long totalByExamId(Integer examId) {
        return lambdaQuery().eq(ExamRecord::getExamId, examId).count();
    }

    @Override
    public ExamRecord findOrFail(Integer id) throws NotFoundException {
        ExamRecord record = getById(id);
        if (record == null) throw new NotFoundException("考试记录不存在");
        return record;
    }

    @Override
    public ExamRecord create(Integer userId, Integer examId, Integer score, Integer isPassed,
                             Integer attempt, String answers) {
        ExamRecord record = new ExamRecord();
        record.setUserId(userId);
        record.setExamId(examId);
        record.setScore(score);
        record.setIsPassed(isPassed);
        record.setAttempt(attempt);
        record.setAnswers(answers);
        record.setStartedAt(new Date());
        save(record);
        return record;
    }

    @Override
    public Integer countByUserAndExam(Integer userId, Integer examId) {
        return (int) (long) lambdaQuery()
                .eq(ExamRecord::getUserId, userId)
                .eq(ExamRecord::getExamId, examId)
                .count();
    }

    @Override
    public ExamRecord getLatestFinished(Integer userId, Integer examId) {
        return lambdaQuery()
                .eq(ExamRecord::getUserId, userId)
                .eq(ExamRecord::getExamId, examId)
                .isNotNull(ExamRecord::getFinishedAt)
                .orderByDesc(ExamRecord::getId)
                .last("LIMIT 1")
                .one();
    }
}
