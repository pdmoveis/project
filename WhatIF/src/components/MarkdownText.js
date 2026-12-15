import { StyleSheet, Text, View } from 'react-native';
import { borderRadius, colors, spacing, typography } from '../theme/tokens';

function renderInlineSegments(text, baseStyle, codeStyle) {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  const parts = String(text || '').split(tokenRegex);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <Text key={index} style={[baseStyle, styles.bold]}>
          {part.slice(2, -2)}
        </Text>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <Text key={index} style={[baseStyle, styles.italic]}>
          {part.slice(1, -1)}
        </Text>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <Text key={index} style={codeStyle}>
          {part.slice(1, -1)}
        </Text>
      );
    }

    return (
      <Text key={index} style={baseStyle}>
        {part}
      </Text>
    );
  });
}

function parseBlocks(markdown) {
  const segments = String(markdown || '').split(/```/);
  const blocks = [];

  segments.forEach((segment, idx) => {
    if (idx % 2 === 1) {
      const lines = segment.split('\n');
      const firstLine = lines[0]?.trim() || '';
      const hasLang = firstLine && !firstLine.includes(' ') && lines.length > 1;
      const codeBody = (hasLang ? lines.slice(1) : lines).join('\n').trim();
      if (codeBody) {
        blocks.push({ type: 'code', content: codeBody });
      }
      return;
    }

    const lines = segment.split('\n');
    lines.forEach((rawLine) => {
      const line = rawLine.trimEnd();
      const trimmed = line.trim();

      if (!trimmed) {
        blocks.push({ type: 'spacer' });
        return;
      }

      if (/^#{1,3}\s+/.test(trimmed)) {
        blocks.push({
          type: 'heading',
          content: trimmed.replace(/^#{1,3}\s+/, ''),
        });
        return;
      }

      if (/^[-*]\s+/.test(trimmed)) {
        blocks.push({
          type: 'bullet',
          marker: '•',
          content: trimmed.replace(/^[-*]\s+/, ''),
        });
        return;
      }

      const orderedMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
      if (orderedMatch) {
        blocks.push({
          type: 'bullet',
          marker: orderedMatch[1],
          content: orderedMatch[2],
        });
        return;
      }

      blocks.push({ type: 'paragraph', content: trimmed });
    });
  });

  return blocks.filter(
    (block, idx, arr) =>
      !(block.type === 'spacer' && (idx === 0 || idx === arr.length - 1 || arr[idx - 1]?.type === 'spacer'))
  );
}

export function MarkdownText({ children, inverse = false }) {
  const blocks = parseBlocks(children);
  const textStyle = inverse ? styles.textInverse : styles.textDefault;
  const headingStyle = inverse ? styles.headingInverse : styles.headingDefault;
  const inlineCodeStyle = inverse ? styles.inlineCodeInverse : styles.inlineCode;

  return (
    <View style={styles.container}>
      {blocks.map((block, index) => {
        if (block.type === 'spacer') {
          return <View key={index} style={styles.spacer} />;
        }

        if (block.type === 'code') {
          return (
            <View
              key={index}
              style={[styles.codeBlock, inverse && styles.codeBlockInverse]}
            >
              <Text style={[styles.codeText, inverse && styles.textInverse]}>
                {block.content}
              </Text>
            </View>
          );
        }

        if (block.type === 'heading') {
          return (
            <Text key={index} style={headingStyle}>
              {renderInlineSegments(block.content, headingStyle, inlineCodeStyle)}
            </Text>
          );
        }

        if (block.type === 'bullet') {
          return (
            <View key={index} style={styles.listRow}>
              <Text style={[textStyle, styles.marker]}>{block.marker}</Text>
              <Text style={[textStyle, styles.listBody]}>
                {renderInlineSegments(block.content, textStyle, inlineCodeStyle)}
              </Text>
            </View>
          );
        }

        return (
          <Text key={index} style={textStyle}>
            {renderInlineSegments(block.content, textStyle, inlineCodeStyle)}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  spacer: {
    height: 4,
  },
  textDefault: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.base,
    color: colors.text,
  },
  textInverse: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.base,
    color: colors.textOnPrimary,
  },
  headingDefault: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.text,
    marginTop: 4,
  },
  headingInverse: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.md,
    color: colors.textOnPrimary,
    marginTop: 4,
  },
  bold: {
    fontFamily: typography.fontFamily.bold,
  },
  italic: {
    fontStyle: 'italic',
  },
  inlineCode: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.sm,
    backgroundColor: colors.surfaceMuted,
    color: colors.text,
  },
  inlineCodeInverse: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.sm,
    backgroundColor: colors.primaryPressed,
    color: colors.textOnPrimary,
  },
  codeBlock: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    marginVertical: 4,
  },
  codeBlockInverse: {
    backgroundColor: colors.primaryPressed,
    borderColor: colors.primarySoft,
  },
  codeText: {
    fontFamily: typography.fontFamily.mono,
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm + 2,
    color: colors.text,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingLeft: spacing.xs,
  },
  marker: {
    fontFamily: typography.fontFamily.semiBold,
    minWidth: 14,
  },
  listBody: {
    flex: 1,
  },
});
