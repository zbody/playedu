package xyz.playedu.common.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.io.Serializable;
import java.util.Date;

@TableName(value = "questions")
@Data
public class Question implements Serializable {
    @TableId(type = IdType.AUTO)
    private Integer id;
    @JsonProperty("category_id")
    private Integer categoryId;
    private String type;
    private String title;
    private String answer;
    private String analysis;
    private Integer score;
    private Integer sort;
    private Date createdAt;
    private Date updatedAt;
}
