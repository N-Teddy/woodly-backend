import { MessageDto } from '../common/responses.dto.js';
import { IsInteger, IsNameList, IsText } from '../common/validation.js';
import { BlogCategory } from './blog-category.entity.js';
import { BlogPost } from './blog-post.entity.js';
import { BlogTag } from './blog-tag.entity.js';
import { Comment } from './comment.entity.js';

export class CreatePostDto {
  @IsText()
  title!: string;

  @IsText()
  content!: string;

  @IsNameList()
  category!: string[];

  @IsNameList()
  tag!: string[];
}

export class CreateTagDto {
  @IsText()
  tagName!: string;
}

export class CreateBlogCategoryDto {
  @IsText()
  categoryName!: string;
}

export class CreateCommentDto {
  @IsText()
  content!: string;

  @IsInteger()
  blogPostId!: number;
}

export class CommentResponseDto extends MessageDto {
  data!: Comment;
}

export class BlogPostDetailsDto extends BlogPost {
  override Tags!: BlogTag[];
  override Categories!: BlogCategory[];
}

export class BlogPostResponseDto extends MessageDto {
  data!: BlogPostDetailsDto;
}

export class TagResponseDto extends MessageDto {
  data!: BlogTag;
}

export class BlogCategoryResponseDto extends MessageDto {
  data!: BlogCategory;
}
