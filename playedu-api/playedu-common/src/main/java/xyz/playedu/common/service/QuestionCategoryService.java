package xyz.playedu.common.service;

import xyz.playedu.common.domain.QuestionCategory;
import xyz.playedu.common.exception.NotFoundException;

import java.util.List;

public interface QuestionCategoryService extends com.baomidou.mybatisplus.extension.service.IService<QuestionCategory> {
    List<QuestionCategory> list();
    QuestionCategory findOrFail(Integer id) throws NotFoundException;
    QuestionCategory create(String name, Integer sort, Integer parentId);
    void update(QuestionCategory category, String name, Integer sort, Integer parentId);
}
