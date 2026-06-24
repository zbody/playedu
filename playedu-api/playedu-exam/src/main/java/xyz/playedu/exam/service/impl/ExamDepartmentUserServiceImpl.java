package xyz.playedu.exam.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import xyz.playedu.exam.domain.ExamDepartmentUser;
import xyz.playedu.exam.mapper.ExamDepartmentUserMapper;
import xyz.playedu.exam.service.ExamDepartmentUserService;

import java.util.List;

@Service
public class ExamDepartmentUserServiceImpl
        extends ServiceImpl<ExamDepartmentUserMapper, ExamDepartmentUser>
        implements ExamDepartmentUserService {

    @Override
    public List<Integer> getExamIdsByDepIds(List<Integer> depIds) {
        return list(query().getWrapper().in("range_id", depIds).eq("type", 0)).stream()
                .map(ExamDepartmentUser::getExamId)
                .toList();
    }

    @Override
    public List<Integer> getExamIdsByUserId(Integer userId) {
        return list(query().getWrapper().eq("range_id", userId).eq("type", 1)).stream()
                .map(ExamDepartmentUser::getExamId)
                .toList();
    }

    @Override
    public List<Integer> getDepIdsByExamId(Integer examId) {
        return list(query().getWrapper().eq("exam_id", examId).eq("type", 0)).stream()
                .map(ExamDepartmentUser::getRangeId)
                .toList();
    }

    @Override
    public List<Integer> getUserIdsByExamId(Integer examId) {
        return list(query().getWrapper().eq("exam_id", examId).eq("type", 1)).stream()
                .map(ExamDepartmentUser::getRangeId)
                .toList();
    }

    @Override
    public void removeByExamId(Integer examId) {
        remove(query().getWrapper().eq("exam_id", examId));
    }
}
