package xyz.playedu.exam.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.util.Date;

@TableName(value = "exam_records")
@Data
public class ExamRecord implements Serializable {
    @TableId(type = IdType.AUTO)
    private Integer id;
    private Integer userId;
    private Integer examId;
    private Integer score;
    private Integer isPassed;
    private Integer attempt;
    private Integer screenSwitchCount;
    private String answers;
    private Date startedAt;
    private Date finishedAt;
    private Date createdAt;
}
