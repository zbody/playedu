package xyz.playedu.exam.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.io.Serializable;

@Data
@TableName(value = "exam_department_user")
public class ExamDepartmentUser implements Serializable {
    @TableId(type = IdType.NONE)
    @JsonProperty("exam_id")
    private Integer examId;

    @JsonProperty("range_id")
    private Integer rangeId;

    private Integer type;

    @TableField(exist = false)
    private static final long serialVersionUID = 1L;
}
