package xyz.playedu.exam.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.util.Date;

@TableName(value = "exam_retake_records")
@Data
public class ExamRetakeRecord implements Serializable {
    @TableId(type = IdType.AUTO)
    private Integer id;
    private Integer userId;
    private Integer examId;
    private Integer sourceRecordId;
    private String reason;
    private Integer status;
    private Date createdAt;
    private Date updatedAt;
}
