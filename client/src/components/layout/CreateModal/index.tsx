import { ImagePlus, X } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../ui/Button';
import { Textarea } from '../../ui/Textarea';
import { createPost } from '../../../features/posts/thunkPosts';
import { useAppDispatch, useAppSelector } from '../../../features/store';
import styles from './CreateModal.module.css';

type CreatePostForm = {
  caption: string;
  image: FileList;
};

type CreateModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const CreateModal = ({ isOpen, onClose }: CreateModalProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isMutating, error } = useAppSelector((state) => state.posts);
  const [preview, setPreview] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreatePostForm>();

  const onSubmit = handleSubmit(async (values) => {
    const image = values.image.item(0);

    if (!image) {
      return;
    }

    const result = await dispatch(createPost({ image, caption: values.caption ?? '' }));

    if (createPost.fulfilled.match(result)) {
      reset();
      setPreview(null);
      onClose();
      navigate('/');
    }
  });

  if (!isOpen) return null;

  return (
    <div className={styles.modal}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h2>Create new post</h2>
          <button
            className={styles.closeButton}
            type="button"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={24} />
          </button>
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
          <div className={styles.actions}>
            <Button type="button" variant="secondary" onClick={onClose} disabled={isMutating}>
              Cancel
            </Button>
            <Button type="submit" disabled={isMutating}>
              {isMutating ? 'Publishing...' : 'Share'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
