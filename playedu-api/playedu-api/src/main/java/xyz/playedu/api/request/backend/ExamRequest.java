package xyz.playedu.api.request.backend;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class ExamRequest {
    @NotBlank(message = "试卷标题不能为空")
    private String title;

    @JsonProperty("category_id")
    private Integer categoryId;
    private String type = "manual";

    @JsonProperty("question_count")
    private Integer questionCount = 0;
    @JsonProperty("random_count")
    private Integer randomCount = 0;
    @JsonProperty("pass_score")
    private Integer passScore = 60;
    private Integer duration = 120;
    @JsonProperty("max_attempts")
    private Integer maxAttempts = 1;
    @JsonProperty("score_mode")
    private Integer scoreMode = 0;
    @JsonProperty("retake_enabled")
    private Integer retakeEnabled = 1;
    @JsonProperty("retake_count")
    private Integer retakeCount = 3;
    @JsonProperty("auto_retake")
    private Integer autoRetake = 0;

    @JsonProperty("dep_ids")
    private Integer[] depIds;

    @JsonProperty("user_ids")
    private Integer[] userIds;

    private List<ExamQuestionItem> questions;

    @Data
    public static class ExamQuestionItem {
        @JsonProperty("question_id")
        private Integer questionId;
        private Integer score = 1;
    }
}
