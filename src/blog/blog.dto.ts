import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsInt, IsNotEmpty, IsString } from 'class-validator';
import { MessageDto } from '../common/responses.dto.js';
import { ToArray, ToNumber } from '../common/transforms.js';
import { Comment } from './comment.entity.js';

export class CreatePostDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content!: string;

  @ApiProperty({ type: [String], description: 'One or more blog category names' })
  @ToArray()
  @IsString({ each: true })
  @ArrayNotEmpty()
  category!: string[];

  @ApiProperty({ type: [String], description: 'One or more tag names' })
  @ToArray()
  @IsString({ each: true })
  @ArrayNotEmpty()
  tag!: string[];
}

export class CreateTagDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  tagName!: string;
}

export class CreateBlogCategoryDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  categoryName!: string;
}

export class CreateCommentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content!: string;

  @ApiProperty({ type: 'integer' })
  @ToNumber()
  @IsInt()
  blogPostId!: number;
}

export class CommentResponseDto extends MessageDto {
  @ApiProperty({ type: Comment })
  data!: Comment;
}
