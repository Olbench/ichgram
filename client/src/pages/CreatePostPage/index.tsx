import { ImagePlus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { Button } from '../../components/ui/Button';
import { Textarea } from '../../components/ui/Textarea';
import { createPost } from '../../features/posts/thunkPosts';
import { useAppDispatch, useAppSelector } from '../../features/store';
import styles from './CreatePostPage.module.css';

type CreatePostForm = {
  caption: string;
  image: FileList;
};

export const CreatePostPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isMutating, error } = useAppSelector((state) => state.posts);
  const [preview, setPreview] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreatePostForm>();

  const onSubmit = handleSubmit(async (values) => {
    const image = values.image.item(0);

    if (!image) {
      return;
    }

    const result = await dispatch(createPost({ image, caption: values.caption ?? '' }));

    if (createPost.fulfilled.match(result)) {
      navigate('/');
    }
  });

  return (
    <AppLayout>
      <section className={styles.page}>
        <div className={styles.title}>
          <h1>Create post</h1>
          <p>Upload an image and write a short caption.</p>
        </div>
        <form className={styles.form} onSubmit={onSubmit}>
          <label className={styles.upload}>
            {preview ? <img src={preview} alt="Selected post preview" /> : <ImagePlus size={44} />}
            <span>{preview ? 'Change image' : 'Choose image'}</span>
            <input
              type="file"
              accept="image/*"
              {...register('image', {
                required: 'Image is required',
                onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
                  const file = event.target.files?.item(0);
                  setPreview(file ? URL.createObjectURL(file) : null);
                },
              })}
            />
          </label>
          {errors.image?.message ? <p className={styles.error}>{errors.image.message}</p> : null}
          <Textarea label="Caption" error={errors.caption?.message} {...register('caption')} />
          {error ? <p className={styles.error}>{error}</p> : null}
          <Button type="submit" disabled={isMutating}>
            {isMutating ? 'Publishing...' : 'Publish'}
          </Button>
        </form>
      </section>
    </AppLayout>
  );
};
