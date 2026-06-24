package xyz.playedu.common.mapper;

import org.apache.ibatis.annotations.Mapper;
import xyz.playedu.common.domain.Question;

@Mapper
public interface QuestionMapper extends com.baomidou.mybatisplus.core.mapper.BaseMapper<Question> {
}
