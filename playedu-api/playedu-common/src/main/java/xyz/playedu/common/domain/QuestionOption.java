package xyz.playedu.common.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.io.Serializable;

@TableName(value = "question_options")
@Data
public class QuestionOption implements Serializable {
    @TableId(type = IdType.AUTO)
    private Integer id;

    private Integer questionId;

    private String label;

    private String content;

    @JsonProperty("is_correct")
    private Integer isCorrect;

    private Integer sort;
}
