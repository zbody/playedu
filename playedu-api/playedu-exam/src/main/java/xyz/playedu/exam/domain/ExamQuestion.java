package xyz.playedu.exam.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;

@TableName(value = "exam_questions")
@Data
public class ExamQuestion implements Serializable {
    @TableId(type = IdType.AUTO)
    private Integer id;
    private Integer examId;
    private Integer questionId;
    private Integer sort;
    private Integer score;
}
