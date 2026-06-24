package xyz.playedu.common.service.impl;

import org.springframework.stereotype.Service;
import xyz.playedu.common.domain.QuestionCategory;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.common.mapper.QuestionCategoryMapper;
import xyz.playedu.common.service.QuestionCategoryService;

import java.util.List;

@Service
public class QuestionCategoryServiceImpl extends com.baomidou.mybatisplus.extension.service.impl.ServiceImpl<QuestionCategoryMapper, QuestionCategory>
        implements QuestionCategoryService {

    @Override
    public List<QuestionCategory> list() {
        return lambdaQuery().orderByAsc(QuestionCategory::getSort).orderByDesc(QuestionCategory::getId).list();
    }

    @Override
    public QuestionCategory findOrFail(Integer id) throws NotFoundException {
        QuestionCategory category = getById(id);
        if (category == null) throw new NotFoundException("题库分类不存在");
        return category;
    }

    @Override
    public QuestionCategory create(String name, Integer sort, Integer parentId) {
        QuestionCategory category = new QuestionCategory();
        category.setName(name);
        category.setSort(sort != null ? sort : 0);
        category.setParentId(parentId != null ? parentId : 0);
        save(category);
        return category;
    }

    @Override
    public void update(QuestionCategory category, String name, Integer sort, Integer parentId) {
        category.setName(name);
        category.setSort(sort);
        category.setParentId(parentId);
        updateById(category);
    }
}
