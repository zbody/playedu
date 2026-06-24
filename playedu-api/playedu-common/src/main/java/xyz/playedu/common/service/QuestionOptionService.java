package xyz.playedu.common.service;

import xyz.playedu.common.domain.QuestionOption;

import java.util.List;

public interface QuestionOptionService extends com.baomidou.mybatisplus.extension.service.IService<QuestionOption> {
    List<QuestionOption> listByQuestionId(Integer questionId);
    void saveOptions(Integer questionId, List<String> labels, List<String> contents, List<Integer> correctFlags);
    void deleteByQuestionId(Integer questionId);
}
