package xyz.playedu.common.service.impl;

import org.springframework.stereotype.Service;
import xyz.playedu.common.domain.QuestionOption;
import xyz.playedu.common.mapper.QuestionOptionMapper;
import xyz.playedu.common.service.QuestionOptionService;

import java.util.ArrayList;
import java.util.List;

@Service
public class QuestionOptionServiceImpl extends com.baomidou.mybatisplus.extension.service.impl.ServiceImpl<QuestionOptionMapper, QuestionOption>
        implements QuestionOptionService {

    @Override
    public List<QuestionOption> listByQuestionId(Integer questionId) {
        return lambdaQuery()
                .eq(QuestionOption::getQuestionId, questionId)
                .orderByAsc(QuestionOption::getSort)
                .list();
    }

    @Override
    public void saveOptions(Integer questionId, List<String> labels, List<String> contents, List<Integer> correctFlags) {
        List<QuestionOption> options = new ArrayList<>();
        for (int i = 0; i < labels.size(); i++) {
            QuestionOption option = new QuestionOption();
            option.setQuestionId(questionId);
            option.setLabel(labels.get(i));
            option.setContent(contents.get(i));
            option.setIsCorrect(correctFlags.get(i));
            option.setSort(i + 1);
            options.add(option);
        }
        saveBatch(options);
    }

    @Override
    public void deleteByQuestionId(Integer questionId) {
        lambdaUpdate().eq(QuestionOption::getQuestionId, questionId).remove();
    }
}
