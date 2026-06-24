package xyz.playedu.exam.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.io.Serializable;
import java.util.Date;

@TableName(value = "exams")
@Data
public class Exam implements Serializable {
    @TableId(type = IdType.AUTO)
    private Integer id;
    private String title;
    @JsonProperty("category_id")
    private Integer categoryId;
    private String type;
    @JsonProperty("question_count")
    private Integer questionCount;
    @JsonProperty("random_count")
    private Integer randomCount;
    @JsonProperty("pass_score")
    private Integer passScore;
    private Integer duration;
    @JsonProperty("max_attempts")
    private Integer maxAttempts;
    @JsonProperty("retake_enabled")
    private Integer retakeEnabled;
    @JsonProperty("retake_count")
    private Integer retakeCount;
    @JsonProperty("auto_retake")
    private Integer autoRetake;
    @JsonProperty("score_mode")
    private Integer scoreMode;
    private Integer status;
    @JsonProperty("admin_id")
    private Integer adminId;
    @JsonProperty("created_at")
    private Date createdAt;
    @JsonProperty("updated_at")
    private Date updatedAt;
}
