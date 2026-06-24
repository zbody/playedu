package xyz.playedu.exam.service.impl;

import org.springframework.stereotype.Service;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.exam.domain.ExamRetakeRecord;
import xyz.playedu.exam.mapper.ExamRetakeRecordMapper;
import xyz.playedu.exam.service.ExamRetakeRecordService;

import java.util.List;

@Service
public class ExamRetakeRecordServiceImpl extends com.baomidou.mybatisplus.extension.service.impl.ServiceImpl<ExamRetakeRecordMapper, ExamRetakeRecord>
        implements ExamRetakeRecordService {

    @Override
    public List<ExamRetakeRecord> listByExamId(Integer examId, Integer page, Integer size) {
        return lambdaQuery()
                .eq(ExamRetakeRecord::getExamId, examId)
                .orderByDesc(ExamRetakeRecord::getId)
                .page(new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, size))
                .getRecords();
    }

    @Override
    public Long totalByExamId(Integer examId) {
        return lambdaQuery().eq(ExamRetakeRecord::getExamId, examId).count();
    }

    @Override
    public ExamRetakeRecord findOrFail(Integer id) throws NotFoundException {
        ExamRetakeRecord record = getById(id);
        if (record == null) throw new NotFoundException("补考记录不存在");
        return record;
    }

    @Override
    public ExamRetakeRecord create(Integer userId, Integer examId, Integer sourceRecordId, String reason) {
        ExamRetakeRecord record = new ExamRetakeRecord();
        record.setUserId(userId);
        record.setExamId(examId);
        record.setSourceRecordId(sourceRecordId);
        record.setReason(reason != null ? reason : "");
        record.setStatus(0);
        save(record);
        return record;
    }

    @Override
    public void updateStatus(Integer id, Integer status) throws NotFoundException {
        ExamRetakeRecord record = findOrFail(id);
        record.setStatus(status);
        updateById(record);
    }

    @Override
    public void markCompletedByUserAndExam(Integer userId, Integer examId) {
        lambdaUpdate()
                .eq(ExamRetakeRecord::getUserId, userId)
                .eq(ExamRetakeRecord::getExamId, examId)
                .eq(ExamRetakeRecord::getStatus, 0)
                .set(ExamRetakeRecord::getStatus, 1)
                .update();
    }
}
