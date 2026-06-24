package xyz.playedu.common.service;

import com.baomidou.mybatisplus.extension.service.IService;
import xyz.playedu.common.domain.Announcement;
import xyz.playedu.common.exception.NotFoundException;

import java.util.List;

public interface AnnouncementService extends IService<Announcement> {
    List<Announcement> paginate(Integer page, Integer size, String title);

    Long total(String title);

    Announcement findOrFail(Integer id) throws NotFoundException;

    Announcement create(String title, String content, Integer adminId, Integer isShow);

    void update(Announcement announcement, String title, String content, Integer isShow);
}
