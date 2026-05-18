import { Button, Heading, Input, TextArea, MultiSelect } from '@chatrank/ui-kit'
import { admin } from '~/trpc-client';
import { useParams } from '@remix-run/react';
import { useState, useEffect } from 'react';
import { contentTaxonomies } from '@chatrank/interface'
import { sentenceCase } from '../../../../../../webapp/src/util/sentenceCase';

// Types for template fields
interface TemplateForm {
  name: string;
  description: string;
  content: string;
  contentPlacements: string;
  contentFormats: string;
  contentSourceTypes: string;
  published: boolean;
}

type TemplatePageProps = {
  templateId: string;
};

export const TemplatePageView = ({ templateId }: TemplatePageProps) => {
  const { data, isLoading, error } = admin.trpc.loadTemplate.useQuery({ id: templateId });
  const { mutateAsync: updateTemplate } = admin.trpc.updateTemplate.useMutation();
  const { mutateAsync: deleteTemplate } = admin.trpc.deleteTemplate.useMutation();
  const [form, setForm] = useState<TemplateForm | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [saving, setSaving] = useState(false);

  // Initialize form state from loaded data
  useEffect(() => {
    if (data) {
      setForm({
        name: data.name || '',
        description: data.description || '',
        content: data.content || '',
        contentPlacements: (data.contentPlacements || []).join(', '),
        contentFormats: (data.contentFormats || []).join(', '),
        contentSourceTypes: (data.contentSourceTypes || []).join(', '),
        published: !!data.published,
      });
    }
  }, [data]);

  if (isLoading || !form) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">Failed to load template.</div>;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) =>
      prev
        ? {
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
          }
        : prev
    );
    setSaveSuccess(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveSuccess(false);
    setSaving(true);
    try {
      await updateTemplate({
        id: templateId,
        name: form.name,
        description: form.description,
        content: form.content,
        contentPlacements: form.contentPlacements.split(',').map((s) => s.trim()).filter(Boolean),
        contentFormats: form.contentFormats.split(',').map((s) => s.trim()).filter(Boolean),
        contentSourceTypes: form.contentSourceTypes.split(',').map((s) => s.trim()).filter(Boolean),
        published: form.published,
      });
      setSaveSuccess(true);
    } catch (err: any) {
      setSaveError(err?.message || 'Failed to save template.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Heading className="max-w-2xl mx-auto mb-4">Edit Template</Heading>
      <form className="max-w-2xl mx-auto p-6 bg-white rounded shadow" onSubmit={handleSave}>
        <div>
          <Heading>Name</Heading>
          <Input name="name" value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <Heading>Description</Heading>
          <TextArea name="description" value={form.description} onChange={handleChange} rows={2} />
        </div>
        <div>
          <Heading>Content</Heading>
          <TextArea name="content" value={form.content} onChange={handleChange} rows={6} />
        </div>
        <div>
          <Heading>Content Placements</Heading>
          <MultiSelect
            options={contentTaxonomies.TaxonomyKeys.ContentPlacement.map((v: string) => ({ label: sentenceCase(v), value: v }))}
            value={form.contentPlacements ? form.contentPlacements.split(',').map((v: string) => v.trim()).filter(Boolean) : []}
            onChange={vals =>
              setForm(f => f ? { ...f, contentPlacements: vals.join(',') } : f)
            }
            title="Content Placements"
          />
        </div>
        <div>
          <Heading>Content Formats</Heading>
          <MultiSelect
            options={contentTaxonomies.TaxonomyKeys.ContentFormat.map((v: string) => ({ label: sentenceCase(v), value: v }))}
            value={form.contentFormats ? form.contentFormats.split(',').map((v: string) => v.trim()).filter(Boolean) : []}
            onChange={vals =>
              setForm(f => f ? { ...f, contentFormats: vals.join(',') } : f)
            }
            title="Content Formats"
          />
        </div>
        <div>
          <Heading>Content Source Types</Heading>
          <MultiSelect
            options={contentTaxonomies.TaxonomyKeys.ContentSourceType.map((v: string) => ({ label: sentenceCase(v), value: v }))}
            value={form.contentSourceTypes ? form.contentSourceTypes.split(',').map((v: string) => v.trim()).filter(Boolean) : []}
            onChange={vals =>
              setForm(f => f ? { ...f, contentSourceTypes: vals.join(',') } : f)
            }
            title="Content Source Types"
          />
        </div>
        <div>
          <label className="inline-flex items-center mt-2">
            <input type="checkbox" name="published" checked={form.published} onChange={handleChange} className="mr-2" />
            <span>Published</span>
          </label>
        </div>
        <div className="mt-6 flex gap-4 items-center justify-end">
          <Button
            variant="danger-secondary"
            onClick={async () => {
              await deleteTemplate({ id: templateId })
              window.location.href = '/admin/content/templates'
            }}
          >
            Delete
          </Button>
          <Button
            type="submit"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save'}
          </Button>
          {saveSuccess && <span className="text-green-600">Template saved!</span>}
          {saveError && <span className="text-red-600">{saveError}</span>}
        </div>
      </form>
    </>
  );
};

export const TemplatePage = () => {
  const { templateId } = useParams();
  if (!templateId) {
    throw new Error('Template ID is required');
  }
  return <TemplatePageView templateId={templateId} />;
};