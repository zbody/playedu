package xyz.playedu.common.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import xyz.playedu.common.domain.Announcement;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.common.mapper.AnnouncementMapper;
import xyz.playedu.common.service.AnnouncementService;

import java.util.Date;
import java.util.List;

@Service
public class AnnouncementServiceImpl extends ServiceImpl<AnnouncementMapper, Announcement>
        implements AnnouncementService {

    @Override
    public List<Announcement> paginate(Integer page, Integer size, String title) {
        return lambdaQuery()
                .like(title != null && !title.isEmpty(), Announcement::getTitle, title)
                .orderByDesc(Announcement::getId)
                .page(new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, size))
                .getRecords();
    }

    @Override
    public Long total(String title) {
        return lambdaQuery()
                .like(title != null && !title.isEmpty(), Announcement::getTitle, title)
                .count();
    }

    @Override
    public Announcement findOrFail(Integer id) throws NotFoundException {
        Announcement announcement = getById(id);
        if (announcement == null) {
            throw new NotFoundException("公告不存在");
        }
        return announcement;
    }

    @Override
    public Announcement create(String title, String content, Integer adminId, Integer isShow) {
        Announcement announcement = new Announcement();
        announcement.setTitle(title);
        announcement.setContent(content);
        announcement.setAdminId(adminId);
        announcement.setIsShow(isShow);
        announcement.setCreatedAt(new Date());
        announcement.setUpdatedAt(new Date());
        save(announcement);
        return announcement;
    }

    @Override
    public void update(Announcement announcement, String title, String content, Integer isShow) {
        announcement.setTitle(title);
        announcement.setContent(content);
        announcement.setIsShow(isShow);
        announcement.setUpdatedAt(new Date());
        updateById(announcement);
    }
}
